import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import fs from "fs";
import path from "path";

export const dynamic = "force-dynamic";

export async function GET() {
  if (process.env.NODE_ENV === "production") {
    return new NextResponse("Not Found", { status: 404 });
  }

  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseServiceKey) {
      return NextResponse.json({ error: "Missing Supabase env vars in Next.js environment" }, { status: 500 });
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Read SQL migration file
    const sqlPath = path.join(process.cwd(), "courses_system.sql");
    if (!fs.existsSync(sqlPath)) {
      return NextResponse.json({ error: `SQL file not found at ${sqlPath}` }, { status: 404 });
    }

    const sql = fs.readFileSync(sqlPath, "utf8");

    console.log("Executing SQL migration via Next.js developer endpoint...");
    const { data, error: rpcError } = await supabase.rpc("exec_sql", { sql });

    if (rpcError) {
      return NextResponse.json({ success: false, error: rpcError.message });
    }

    return NextResponse.json({
      success: true,
      message: "Courses system migration executed successfully!",
      migrationResult: data
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
