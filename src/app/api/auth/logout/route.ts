import { createClient } from "@/utils/supabase/server";
import { NextResponse, type NextRequest } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const supabase = await createClient();
  await supabase.auth.signOut();
  
  const redirectUrl = new URL("/login", request.url);
  return NextResponse.redirect(redirectUrl);
}
