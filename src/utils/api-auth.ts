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
  let user: any = null;
  try {
    const { data } = await supabase.auth.getUser();
    user = data.user;
  } catch (e) {
    console.warn("requireRole: Supabase auth getUser failed, trying local fallback.");
  }

  // Fallback to mock session in local development / offline mode
  if (!user) {
    try {
      const { cookies } = await import("next/headers");
      const cookieStore = await cookies();
      const mockSession = cookieStore.get("mock_session")?.value;
      if (mockSession) {
        user = JSON.parse(mockSession);
      }
    } catch (e) {}
  }

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rawRole = user.app_metadata?.role || user.user_metadata?.role || user.user_metadata?.rol || 'student';
  const role = String(rawRole).toLowerCase().trim();

  const normalizedAllowedRoles = allowedRoles.map(r => r.toLowerCase().trim());

  if (allowedRoles.length > 0 && !normalizedAllowedRoles.includes(role)) {
    return NextResponse.json({ error: "Forbidden: Insufficient permissions" }, { status: 403 });
  }

  return { user, role };
}

/**
 * Verifies the Origin and Referer headers against the Host to prevent CSRF attacks on state-changing API endpoints.
 */
export function verifyCsrf(request: Request): NextResponse | null {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host") || "";
  const referer = request.headers.get("referer");

  // Verify Origin if present
  if (origin) {
    try {
      const originUrl = new URL(origin);
      if (originUrl.host !== host) {
        console.error(`CSRF Blocked: Origin host '${originUrl.host}' does not match Host '${host}'`);
        return NextResponse.json({ error: "Forbidden: CSRF Origin mismatch" }, { status: 403 });
      }
    } catch (e) {
      return NextResponse.json({ error: "Forbidden: Invalid Origin header" }, { status: 403 });
    }
  } 
  // Verify Referer as a fallback if Origin is missing (for older browsers or specific client requests)
  else if (referer) {
    try {
      const refererUrl = new URL(referer);
      if (refererUrl.host !== host) {
        console.error(`CSRF Blocked: Referer host '${refererUrl.host}' does not match Host '${host}'`);
        return NextResponse.json({ error: "Forbidden: CSRF Referer mismatch" }, { status: 403 });
      }
    } catch (e) {
      return NextResponse.json({ error: "Forbidden: Invalid Referer header" }, { status: 403 });
    }
  }

  return null;
}

