import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface AdminGuardResult {
  allowed: boolean;
  reason?:
    | "supabase_not_configured"
    | "unauthenticated"
    | "not_owner_email"
    | "not_owner_role"
    | "mfa_required";
  email?: string;
  userId?: string;
}

/**
 * Server-side owner admin guard enforced on every /admin page and /api/admin/* route.
 * Checks:
 *  1) Valid authenticated Supabase session
 *  2) Email matches OWNER_ADMIN_EMAIL env var
 *  3) Database profile.role === 'owner_admin'
 *  4) Two-step verification (TOTP MFA) completed at AAL2
 */
export async function requireOwnerAdmin(): Promise<AdminGuardResult> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { allowed: false, reason: "supabase_not_configured" };
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user || !user.email) {
    return { allowed: false, reason: "unauthenticated" };
  }

  const expectedEmail = process.env.OWNER_ADMIN_EMAIL?.trim().toLowerCase();
  if (!expectedEmail || user.email.toLowerCase() !== expectedEmail) {
    return { allowed: false, reason: "not_owner_email" };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile || profile.role !== "owner_admin") {
    return { allowed: false, reason: "not_owner_role" };
  }

  const { data: aalData } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (!aalData || aalData.currentLevel !== "aal2") {
    return { allowed: false, reason: "mfa_required" };
  }

  return {
    allowed: true,
    email: user.email,
    userId: user.id,
  };
}
