import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function GET() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseServiceKey) {
    return NextResponse.json(
      { error: "Missing Supabase configuration env variables." },
      { status: 500 }
    );
  }

  // Check if dev endpoints are allowed
  if (process.env.ALLOW_DEV_ENDPOINTS !== "true" && process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Dev endpoints are not allowed." }, { status: 403 });
  }

  const supabase = createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  });

  const email = "admin@fetih.com";
  const password = "admin123password";

  try {
    // 1. List users to check if the admin user already exists
    const { data: usersData, error: listError } = await supabase.auth.admin.listUsers();
    if (listError) {
      return NextResponse.json({ error: "List users failed: " + listError.message }, { status: 500 });
    }

    const existingUser = usersData.users.find(u => u.email?.toLowerCase().trim() === email);
    let userId: string;

    if (existingUser) {
      // User exists, update password and metadata
      const { data: updated, error: updateErr } = await supabase.auth.admin.updateUserById(
        existingUser.id,
        {
          password: password,
          email_confirm: true,
          app_metadata: { role: "admin" },
          user_metadata: { ad_soyad: "Sistem Yöneticisi", role: "admin" }
        }
      );

      if (updateErr || !updated.user) {
        return NextResponse.json({ error: "Update admin user failed: " + (updateErr?.message || "User is null") }, { status: 500 });
      }
      userId = updated.user.id;
    } else {
      // User does not exist, create new admin
      const { data: created, error: createErr } = await supabase.auth.admin.createUser({
        email: email,
        password: password,
        email_confirm: true,
        app_metadata: { role: "admin" },
        user_metadata: { ad_soyad: "Sistem Yöneticisi", role: "admin" }
      });

      if (createErr || !created.user) {
        return NextResponse.json({ error: "Create admin user failed: " + (createErr?.message || "User is null") }, { status: 500 });
      }
      userId = created.user.id;
    }

    // 2. Ensure profile exists and is approved with admin role
    const { error: profileErr } = await supabase
      .from("profiles")
      .upsert({
        id: userId,
        full_name: "Sistem Yöneticisi",
        role: "admin",
        is_approved: true
      });

    if (profileErr) {
      return NextResponse.json({
        success: false,
        error: "User created/updated in Auth but profile upsert failed: " + profileErr.message
      }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: "Admin credentials created/updated successfully.",
      user: {
        id: userId,
        email: email,
        role: "admin"
      }
    });

  } catch (error: any) {
    return NextResponse.json({ error: error.message || error }, { status: 500 });
  }
}
