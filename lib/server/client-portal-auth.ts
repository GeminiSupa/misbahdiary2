import { getSiteUrl } from "@/lib/seo";
import { randomUUID } from "crypto";
import { z } from "zod";
import { sendEmail } from "@/lib/email/service";
import { supabaseAdminClient } from "@/lib/supabase/admin";
import { isRateLimited } from "@/lib/server/rate-limit";

const emailSchema = z.string().email();

/** Minimum strength for firm-assigned client portal passwords. */
export const portalPasswordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters.")
  .max(72, "Password is too long.");
const MAX_USER_SCAN_PAGES = 10;
const USERS_PER_PAGE = 1000;
const PROXY_TOKEN_TTL_MS = 15 * 60 * 1000; // 15 minutes


export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function validatePortalEmail(email: string): boolean {
  return emailSchema.safeParse(email).success;
}

export async function findAuthUserByEmail(normalizedEmail: string) {
  // Fast path: exact lookup in the database (supabase/migrations/20261203_auth_user_lookup.sql).
  const { data: userId, error: lookupError } = await supabaseAdminClient.rpc(
    "find_auth_user_id_by_email",
    { p_email: normalizedEmail },
  );
  if (!lookupError) {
    if (!userId) return null;
    const { data, error } = await supabaseAdminClient.auth.admin.getUserById(userId);
    if (error) throw new Error(`Unable to read auth user: ${error.message}`);
    return data.user ?? null;
  }

  // Fallback until the lookup function is installed: page through users.
  return scanAuthUsersByEmail(normalizedEmail);
}

async function scanAuthUsersByEmail(normalizedEmail: string) {
  for (let page = 1; page <= MAX_USER_SCAN_PAGES; page += 1) {
    const { data, error } = await supabaseAdminClient.auth.admin.listUsers({
      page,
      perPage: USERS_PER_PAGE,
    });

    if (error) {
      throw new Error(`Unable to read auth users: ${error.message}`);
    }

    const found = data.users.find((user) => normalizeEmail(user.email ?? "") === normalizedEmail);
    if (found) {
      return found;
    }

    if (data.users.length < USERS_PER_PAGE) {
      break;
    }
  }

  return null;
}

type AuthUser = NonNullable<
  Awaited<ReturnType<typeof supabaseAdminClient.auth.admin.getUserById>>["data"]["user"]
>;

/** Raised when an email/account cannot be used as a client portal login. */
export class PortalAccountConflictError extends Error {
  readonly status = 409;
}

function portalFirmIdOf(user: AuthUser): string | null {
  const value = (user.app_metadata as Record<string, unknown> | undefined)?.portal_firm_id;
  return typeof value === "string" && value.length > 0 ? value : null;
}

/**
 * An existing account may be linked to a firm's client portal only when it is a
 * plain account: not a member of any firm, not a platform admin, not already a
 * portal login for another firm. This stops a firm from "claiming" a lawyer's
 * or admin's account by adding their email as a client.
 */
async function assertAccountUsableForPortal(user: AuthUser, firmId: string): Promise<void> {
  const conflict = new PortalAccountConflictError(
    "This email already belongs to a Lawyer Diary account and can't be used for a client portal. Ask the client for a different email.",
  );

  const taggedFirm = portalFirmIdOf(user);
  if (taggedFirm && taggedFirm !== firmId) {
    throw conflict;
  }

  const { data: profile, error: profileError } = await supabaseAdminClient
    .from("profiles")
    .select("firm_id, role, is_super_admin")
    .eq("id", user.id)
    .maybeSingle();
  if (profileError) {
    throw new Error(`Unable to check account: ${profileError.message}`);
  }
  const p = profile as { firm_id: string | null; role: string | null; is_super_admin?: boolean } | null;
  if (p && (p.firm_id || p.is_super_admin === true || (p.role && p.role !== "client"))) {
    throw conflict;
  }

  const { data: otherFirmLinks, error: linkError } = await supabaseAdminClient
    .from("clients")
    .select("id")
    .eq("auth_user_id", user.id)
    .neq("firm_id", firmId)
    .limit(1);
  if (linkError) {
    throw new Error(`Unable to check account: ${linkError.message}`);
  }
  if ((otherFirmLinks ?? []).length > 0) {
    throw conflict;
  }
}

/** Only accounts this firm created for its portal may have their password set by the firm. */
async function assertFirmOwnsPortalAccount(user: AuthUser, firmId: string): Promise<void> {
  await assertAccountUsableForPortal(user, firmId);
  if (portalFirmIdOf(user) !== firmId) {
    throw new PortalAccountConflictError(
      "This client already had a Lawyer Diary account before portal access was enabled, so you can't set their password. Send them a login link instead.",
    );
  }
}

async function createPortalAuthUser(normalizedEmail: string, firmId: string, password?: string) {
  const { data, error } = await supabaseAdminClient.auth.admin.createUser({
    email: normalizedEmail,
    email_confirm: true,
    ...(password ? { password } : {}),
    app_metadata: { portal_firm_id: firmId },
  });

  if (error) {
    const message = error.message.toLowerCase();
    if (message.includes("already") || message.includes("exists") || message.includes("registered")) {
      // Lost a race with another request: treat it as an existing account.
      const raced = await findAuthUserByEmail(normalizedEmail);
      if (raced) return { user: raced as AuthUser, created: false };
    }
    throw new Error(`Unable to create auth user: ${error.message}`);
  }
  if (!data.user) {
    throw new Error("Auth user creation returned no user.");
  }
  return { user: data.user as AuthUser, created: true };
}

/**
 * Load or create the auth account for a client portal login.
 * - New accounts are created and tagged with the firm (app_metadata.portal_firm_id).
 * - Existing accounts must be plain, unaffiliated accounts (see assertAccountUsableForPortal).
 * - A password is applied only to accounts this firm created for its portal.
 * Call only from trusted server routes after permission checks.
 */
export async function getOrCreateAuthUserWithOptionalPassword(
  normalizedEmail: string,
  rawPassword: string | undefined | null,
  firmId: string,
) {
  const hasPassword =
    rawPassword !== undefined && rawPassword !== null && String(rawPassword).trim().length > 0;
  const password = hasPassword ? portalPasswordSchema.parse(String(rawPassword).trim()) : undefined;

  const existing = (await findAuthUserByEmail(normalizedEmail)) as AuthUser | null;
  const { user, created } = existing
    ? { user: existing, created: false }
    : await createPortalAuthUser(normalizedEmail, firmId, password);

  if (!created) {
    if (password) {
      await assertFirmOwnsPortalAccount(user, firmId);
      const { error } = await supabaseAdminClient.auth.admin.updateUserById(user.id, {
        password,
        email_confirm: true,
      });
      if (error) {
        throw new Error(`Unable to set portal password: ${error.message}`);
      }
    } else {
      await assertAccountUsableForPortal(user, firmId);
    }
  }

  return user;
}

/** Set a portal password on an account the given firm created for its portal. */
export async function updateAuthUserPortalPassword(
  authUserId: string,
  rawPassword: string,
  firmId: string,
) {
  const password = portalPasswordSchema.parse(rawPassword.trim());
  const { data, error: loadError } = await supabaseAdminClient.auth.admin.getUserById(authUserId);
  if (loadError || !data.user) {
    throw new Error("Unable to load the client's portal account.");
  }
  await assertFirmOwnsPortalAccount(data.user, firmId);

  const { error } = await supabaseAdminClient.auth.admin.updateUserById(authUserId, {
    password,
    email_confirm: true,
  });
  if (error) {
    throw new Error(`Unable to update portal password: ${error.message}`);
  }
}

/** Email address of a linked portal account (the address the login link must go to). */
export async function getPortalAccountEmail(authUserId: string): Promise<string | null> {
  const { data, error } = await supabaseAdminClient.auth.admin.getUserById(authUserId);
  if (error || !data.user?.email) return null;
  return normalizeEmail(data.user.email);
}

function getPublicSiteBaseUrl(requestOrigin: string): string {
  const site = getSiteUrl();
  return site.startsWith("http://localhost") ? requestOrigin : site;
}

export function getPortalRedirectUrl(requestOrigin: string): string {
  const baseUrl = getPublicSiteBaseUrl(requestOrigin);
  const redirectUrl = new URL("/auth/callback", baseUrl);
  redirectUrl.searchParams.set("next", "/client/dashboard");
  return redirectUrl.toString();
}


function isResendConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.RESEND_FROM_EMAIL);
}

export async function sendClientPortalMagicLink(options: {
  normalizedEmail: string;
  requestOrigin: string;
  scopeKey?: string;
}) {
  try {
    // One link per client per minute, and at most 10 per email address per day.
    const scope = options.scopeKey ?? "default";
    if (
      (await isRateLimited(`portal-link:${scope}:${options.normalizedEmail}`, 60, 1)) ||
      (await isRateLimited(`portal-link-daily:${options.normalizedEmail}`, 24 * 60 * 60, 10))
    ) {
      return {
        ok: false as const,
        retryAfterSeconds: 60,
        message: "Please wait before sending another login link.",
      };
    }

    const redirectTo = getPortalRedirectUrl(options.requestOrigin);

    const { data: linkData, error: linkError } = await supabaseAdminClient.auth.admin.generateLink({
      type: "magiclink",
      email: options.normalizedEmail,
      options: {
        redirectTo,
      },
    });

    if (linkError) {
      return {
        ok: false as const,
        message: linkError.message,
      };
    }

    const resolvedLink = linkData?.properties?.action_link;
    if (!resolvedLink || typeof resolvedLink !== "string") {
      return {
        ok: false as const,
        message: "Could not generate login link. Please try again.",
      };
    }

    const token = randomUUID();
    const expiresAt = new Date(Date.now() + PROXY_TOKEN_TTL_MS).toISOString();

    const { data: inserted, error: insertError } = await supabaseAdminClient
      .from("client_portal_magic_link_tokens")
      .insert({
        token,
        supabase_action_link: resolvedLink,
        expires_at: expiresAt,
      })
      .select("id")
      .maybeSingle();

    if (insertError || !inserted?.id) {
      return {
        ok: false as const,
        message: insertError?.message ?? "Could not store login link.",
      };
    }

    const baseUrl = getPublicSiteBaseUrl(options.requestOrigin);
    const clientLoginUrl = new URL("/client-login", baseUrl);
    clientLoginUrl.searchParams.set("token", token);

    const clientLoginUrlString = clientLoginUrl.toString();
    const subject = "Your Client Portal Access - VakeelDiary";
    const text = `Hello,

Your lawyer has given you access to your client portal.

Click the link below to access your dashboard:
${clientLoginUrlString}

This link expires in 15 minutes.

If you did not expect this email, please ignore it.`;

    const html = `<p>Hello,</p>
<p>Your lawyer has given you access to your client portal.</p>
<p><a href="${clientLoginUrlString}" style="display:inline-block;padding:12px 20px;background:#2563eb;color:#fff;text-decoration:none;border-radius:8px;font-weight:600;">Access My Dashboard</a></p>
<p style="color:#64748b;font-size:14px;">This link expires in 15 minutes.</p>
<p style="color:#64748b;font-size:14px;">If you did not expect this email, please ignore it.</p>`;

    if (!isResendConfigured()) {
      await supabaseAdminClient.from("client_portal_magic_link_tokens").delete().eq("id", inserted.id);
      return {
        ok: false as const,
        message: "Email delivery is not configured. Ask an administrator to configure Resend.",
      };
    }

    const emailResult = await sendEmail({
      to: options.normalizedEmail,
      subject,
      text,
      html,
    });

    if (!emailResult.success) {
      await supabaseAdminClient.from("client_portal_magic_link_tokens").delete().eq("id", inserted.id);
      return {
        ok: false as const,
        message: emailResult.error ?? "Could not send login email.",
      };
    }

    return { ok: true as const };
  } catch (err) {
    console.error("[client-portal] sendClientPortalMagicLink failed:", err);
    throw err;
  }
}
