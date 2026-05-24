import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

export async function GET() {
  if (process.env.NODE_ENV === "production") {
    return new NextResponse("Not Found", { status: 404 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseServiceKey) {
    return NextResponse.json({ error: "Missing Supabase env vars" }, { status: 500 });
  }

  const supabase = createClient(supabaseUrl, supabaseServiceKey);

  const migrationSql = `
    -- profiles tablosuna abonelik süre takip kolonlarını ekleyelim
    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS subscription_approved_at TIMESTAMP WITH TIME ZONE DEFAULT now();
    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS subscription_expires_at TIMESTAMP WITH TIME ZONE DEFAULT (now() + INTERVAL '1 year');

    -- Geriye dönük olarak mevcut kayıtlar için onay ve bitiş sürelerini set edelim
    UPDATE public.profiles
    SET 
      subscription_approved_at = COALESCE(created_at, now())
    WHERE subscription_approved_at IS NULL;

    UPDATE public.profiles
    SET 
      subscription_expires_at = subscription_approved_at + INTERVAL '1 year'
    WHERE subscription_expires_at IS NULL;
  `;

  try {
    console.log("Executing SQL migration via dev endpoint...");
    const { data, error: rpcError } = await supabase.rpc('exec_sql', { sql: migrationSql });

    if (rpcError) {
      return NextResponse.json({ success: false, error: rpcError.message });
    }

    // Verify columns by selecting one row
    const { data: testProfiles, error: selectError } = await supabase
      .from("profiles")
      .select("id, full_name, subscription_approved_at, subscription_expires_at")
      .limit(5);

    return NextResponse.json({
      success: true,
      migrationResult: data,
      selectError: selectError ? selectError.message : null,
      testProfiles: testProfiles || []
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message });
  }
}

