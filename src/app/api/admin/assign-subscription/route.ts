import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { requireRole, verifyCsrf } from "@/utils/api-auth";
import { logSystemEvent } from "@/lib/logger";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  // CSRF verification check
  const csrfViolation = verifyCsrf(request);
  if (csrfViolation) return csrfViolation;

  // 1. Authorize the user (must be admin)
  const authResult = await requireRole(["admin"]);
  if (authResult instanceof NextResponse) {
    return authResult;
  }

  // 2. Parse the request body
  let body;
  try {
    body = await request.json();
  } catch (e) {
    return NextResponse.json({ error: "Geçersiz JSON formatı." }, { status: 400 });
  }

  const { studentEmail, planId, planName, durationDays } = body;

  if (!studentEmail || !planId || !planName || !durationDays) {
    return NextResponse.json(
      { error: "Eksik parametreler (studentEmail, planId, planName, durationDays gereklidir)." },
      { status: 400 }
    );
  }

  // 1. Email format check
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const cleanedEmail = studentEmail.trim().toLowerCase();
  if (!emailRegex.test(cleanedEmail)) {
    return NextResponse.json({ error: "Geçersiz e-posta formatı." }, { status: 400 });
  }

  // 2. Duration check (positive integer)
  const parsedDuration = parseInt(String(durationDays), 10);
  if (isNaN(parsedDuration) || parsedDuration <= 0 || parsedDuration > 3650) {
    return NextResponse.json({ error: "Geçersiz süre (durationDays pozitif bir sayı olmalıdır)." }, { status: 400 });
  }

  // 3. Plan ID format check (slug/alphanumeric with hyphens/underscores)
  const planIdRegex = /^[a-zA-Z0-9\-_]+$/;
  if (!planIdRegex.test(planId)) {
    return NextResponse.json({ error: "Geçersiz abonelik plan kimliği (planId) formatı." }, { status: 400 });
  }

  // 4. Plan Name sanity check (no HTML or script characters)
  if (/[<>]/.test(planName)) {
    return NextResponse.json({ error: "Abonelik plan adı (planName) zararlı karakterler içeremez." }, { status: 400 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseServiceKey) {
    return NextResponse.json(
      { error: "Sunucu yapılandırma hatası (Supabase env vars eksik)." },
      { status: 500 }
    );
  }

  // Create client with service_role to bypass RLS and query auth schemas
  const supabase = createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  });

  try {
    let userId: string | null = null;
    let fullName: string = "Öğrenci";

    const cleanedEmail = studentEmail.trim().toLowerCase();

    // Method A: Direct auth.users schema query (highly efficient)
    try {
      const { data: authUser, error: authErr } = await supabase
        .schema("auth")
        .from("users")
        .select("id, raw_user_meta_data")
        .eq("email", cleanedEmail)
        .maybeSingle();

      if (!authErr && authUser) {
        userId = authUser.id;
        fullName =
          authUser.raw_user_meta_data?.ad_soyad ||
          authUser.raw_user_meta_data?.full_name ||
          "Öğrenci";
      }
    } catch (e) {
      console.log("Direct auth query failed or not permitted, trying fallback listUsers");
    }

    // Method B: Fallback to listing auth users (always works in development/standard Supabase setup)
    if (!userId) {
      const { data: usersData, error: listError } = await supabase.auth.admin.listUsers();
      if (listError) {
        return NextResponse.json(
          { error: "Kullanıcı listesi alınamadı: " + listError.message },
          { status: 500 }
        );
      }

      const matchingUser = usersData.users.find(
        u => u.email?.toLowerCase().trim() === cleanedEmail
      );

      if (matchingUser) {
        userId = matchingUser.id;
        fullName =
          matchingUser.user_metadata?.ad_soyad ||
          matchingUser.user_metadata?.full_name ||
          "Öğrenci";
      }
    }

    if (!userId) {
      return NextResponse.json(
        { error: `"${studentEmail}" e-posta adresine sahip öğrenci bulunamadı.` },
        { status: 404 }
      );
    }

    // 3. Fetch plan details (allowed_grades and subscribers count)
    const { data: targetPlan } = await supabase
      .from("subscription_plans")
      .select("subscribers, allowed_grades")
      .eq("id", planId)
      .maybeSingle();

    const allowedGrades = targetPlan?.allowed_grades || [];
    let targetGrade = "İlkokul 1. Sınıf"; // default fallback
    if (allowedGrades && allowedGrades.length > 0) {
      targetGrade = allowedGrades[0];
    }

    // 4. Check if user already has a profile. If not, create one to ensure sync
    const { data: profileCheck, error: profileCheckErr } = await supabase
      .from("profiles")
      .select("id, full_name")
      .eq("id", userId)
      .maybeSingle();

    const approvedAt = new Date().toISOString();
    const expiresAt = new Date(
      Date.now() + Number(durationDays) * 24 * 60 * 60 * 1000
    ).toISOString();

    if (profileCheckErr) {
      return NextResponse.json(
        { error: "Profil kontrolü sırasında hata oluştu: " + profileCheckErr.message },
        { status: 500 }
      );
    }

    if (!profileCheck) {
      // Create a profile record for the student since they registered but trigger might have missed it
      const { error: insertError } = await supabase.from("profiles").insert({
        id: userId,
        full_name: fullName,
        role: "student",
        is_approved: true,
        subscription_plan_id: planId,
        subscription_plan_name: planName,
        subscription_approved_at: approvedAt,
        subscription_expires_at: expiresAt,
        grade: targetGrade // Sync grade with plan automatically!
      });

      if (insertError) {
        return NextResponse.json(
          { error: "Kullanıcı profili oluşturulurken hata: " + insertError.message },
          { status: 500 }
        );
      }
    } else {
      // Profile exists, update subscription details and auto-sync grade
      const { error: updateError } = await supabase
        .from("profiles")
        .update({
          subscription_plan_id: planId,
          subscription_plan_name: planName,
          subscription_approved_at: approvedAt,
          subscription_expires_at: expiresAt,
          grade: targetGrade // Sync grade with plan automatically!
        })
        .eq("id", userId);

      if (updateError) {
        return NextResponse.json(
          { error: "Abonelik güncellenirken hata: " + updateError.message },
          { status: 500 }
        );
      }

      // If user had a different full name stored, keep it
      fullName = profileCheck.full_name || fullName;
    }

    // 5. Update the subscription plan's subscriber count
    const currentSubscribers = targetPlan?.subscribers || 0;
    await supabase
      .from("subscription_plans")
      .update({ subscribers: currentSubscribers + 1 })
      .eq("id", planId);

    // 6. Audit and action logging for administrative action (Service Role security standard)
    try {
      await logSystemEvent({
        level: 'warning', // Warning or info for audit logs of admin changes
        source: 'admin_subscription_assignment',
        message: `Yönetici (ID: ${authResult.user.id}), '${studentEmail}' (ID: ${userId}) kullanıcısına manuel olarak "${planName}" (Plan ID: ${planId}) aboneliğini ${durationDays} günlüğüne atadı.`,
        userId: authResult.user.id
      });
    } catch (logErr) {
      console.error("Audit log recording failed:", logErr);
    }

    return NextResponse.json({
      success: true,
      message: "Manuel abonelik başarıyla atandı.",
      userProfile: {
        id: userId,
        full_name: fullName
      }
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || err }, { status: 500 });
  }
}
