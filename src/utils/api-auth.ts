import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { User } from "@supabase/supabase-js";

export type ApiAuthResult = {
  user: User;
  role: string;
};

/**
 * Ensures the request is made by an authenticated user with an allowed role.
 * Useful for securing API routes.
 * 
 * @param allowedRoles Array of allowed roles (e.g. ['admin', 'teacher']). If empty, allows any authenticated user.
 * @returns { user, role } if successful. If unauthorized, throws a Response which should be caught or returns undefined if you want to handle it.
 */
export async function requireRole(allowedRoles: string[] = []): Promise<ApiAuthResult | NextResponse> {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rawRole = user.app_metadata?.role || 'student';
  const role = String(rawRole).toLowerCase().trim();

  const normalizedAllowedRoles = allowedRoles.map(r => r.toLowerCase().trim());

  if (allowedRoles.length > 0 && !normalizedAllowedRoles.includes(role)) {
    return NextResponse.json({ error: "Forbidden: Insufficient permissions" }, { status: 403 });
  }

  return { user, role };
}
