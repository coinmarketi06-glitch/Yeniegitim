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
    return NextResponse.json({ error: "Supabase URL veya Service Role Key bulunamadı." }, { status: 500 });
  }

  const supabase = createClient(supabaseUrl, supabaseServiceKey);

  try {
    const { data, error } = await supabase
      .from('notifications')
      .select('sender_id, sender_name, sender_role')
      .limit(1);

    if (error) {
      return NextResponse.json({ error: error.message, details: error }, { status: 200 });
    }

    return NextResponse.json({ message: "Success", data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 200 });
  }
}








