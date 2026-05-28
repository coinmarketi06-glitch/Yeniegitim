import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

export async function GET() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseServiceKey) {
    return NextResponse.json({ error: "Missing Supabase env vars" }, { status: 500 });
  }

  const supabase = createClient(supabaseUrl, supabaseServiceKey);
  const userId = "9058cdda-5182-4f55-8b11-5ec1ab0d4c19"; // Test Öğrenci

  try {
    const { data: updatedProfile, error } = await supabase
      .from("profiles")
      .update({
        subscription_plan_id: "plan-1779400140230", // Gerçek 1. Sınıf Paketi ID'si
        subscription_plan_name: "1. Sınıf Tüm Dersler",
        subscription_approved_at: new Date().toISOString(),
        subscription_expires_at: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString()
      })
      .eq("id", userId)
      .select("*")
      .maybeSingle();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: "Öğrenci aboneliği başarıyla gerçek 1. Sınıf paketiyle güncellendi.",
      updatedProfile
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
