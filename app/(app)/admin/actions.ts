"use server";

import { redirect } from "next/navigation";
import { publicError } from "@/lib/server/public-error";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createFirmSchema, type CreateFirmSchema } from "@/lib/validation/admin";
import { isSuperAdmin } from "@/lib/server/access-control";

type ActionState = {
  success?: boolean;
  message?: string;
  fieldErrors?: Record<string, string[]>;
};

/**
 * Verify that the current user is a super admin
 */
async function verifySuperAdmin(): Promise<{ userId: string } | ActionState> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/sign-in");
  }

  const isAdmin = await isSuperAdmin(user.id);
  if (!isAdmin) {
    return {
      message: "Access denied. Super admin privileges required.",
    };
  }

  return { userId: user.id };
}

/**
 * Create a new firm with a firm owner
 */
export async function createFirmWithOwner(
  values: CreateFirmSchema,
): Promise<ActionState> {
  const adminCheck = await verifySuperAdmin();
  if ("message" in adminCheck) {
    return adminCheck;
  }

  const parsed = createFirmSchema.safeParse(values);
  if (!parsed.success) {
    return {
      message: "Please review the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const { supabaseAdminClient } = await import("@/lib/supabase/admin");
  const { findAuthUserByEmail, normalizeEmail } = await import("@/lib/server/client-portal-auth");

  // Check if firm owner email already exists (scans all pages, not just the first 50 users)
  const existingUser = await findAuthUserByEmail(normalizeEmail(parsed.data.ownerEmail));

  if (existingUser) {
    return { message: "A user with this email already exists." };
  }

  try {
    // Create firm owner user account
    const { data: newUser, error: createError } = await supabaseAdminClient.auth.admin.createUser({
      email: parsed.data.ownerEmail,
      password: parsed.data.ownerPassword,
      email_confirm: true,
      user_metadata: {
        role: "principal_partner",
        full_name: parsed.data.ownerFullName,
      },
    });

    if (createError || !newUser.user) {
      return {
        message: createError?.message || "Failed to create firm owner account",
      };
    }

    // Create the firm with free access (service role: the owner is another user).
    const { data: firm, error: firmError } = await supabaseAdminClient
      .from("firms")
      .insert({
        name: parsed.data.firmName,
        contact_email: parsed.data.contactEmail,
        contact_phone: parsed.data.contactPhone || null,
        address: parsed.data.address || null,
        owner_id: newUser.user.id,
        locale: "en-PK",
        timezone: "Asia/Karachi",
      })
      .select("id")
      .single();

    if (firmError || !firm) {
      // Rollback: delete the user if firm creation fails
      await supabaseAdminClient.auth.admin.deleteUser(newUser.user.id);
      return {
        message: firmError?.message || "Failed to create firm",
      };
    }

    // Update profile with firm_id and role
    const { error: profileError } = await supabaseAdminClient
      .from("profiles")
      .update({
        firm_id: firm.id,
        role: "principal_partner",
        full_name: parsed.data.ownerFullName,
      })
      .eq("id", newUser.user.id);

    if (profileError) {
      // Try inserting if update fails
      const { error: insertError } = await supabaseAdminClient.from("profiles").insert({
        id: newUser.user.id,
        firm_id: firm.id,
        role: "principal_partner",
        full_name: parsed.data.ownerFullName,
      });

      if (insertError) {
        console.error("Failed to create/update profile after firm creation:", insertError);
        return {
          message: "Firm and user were created but profile setup failed. Please contact support.",
        };
      }
    }

    return { success: true };
  } catch (error) {
    console.error("Error creating firm with owner:", error);
    return {
      message: error instanceof Error ? error.message : "Failed to create firm",
    };
  }
}

/**
 * List all firms (super admin only)
 */
export async function listAllFirms(): Promise<
  | {
      firms: Array<{
        id: string;
        name: string;
        contact_email: string | null;
        owner_id: string | null;
        created_at: string;
        owner_name: string | null;
      }>;
    }
  | ActionState
> {
  const adminCheck = await verifySuperAdmin();
  if ("message" in adminCheck) {
    return adminCheck;
  }

  const { supabaseAdminClient } = await import("@/lib/supabase/admin");

  // Use admin client to bypass RLS - super admins need to see ALL firms
  const { data: firms, error } = await supabaseAdminClient
    .from("firms")
    .select("id, name, contact_email, owner_id, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    return { message: publicError("Failed to fetch firms", error) };
  }

  const ownerIds = [...new Set((firms ?? []).map((f) => f.owner_id).filter(Boolean) as string[])];
  const ownerNames: Record<string, string | null> = {};

  if (ownerIds.length > 0) {
    const { data: profiles } = await supabaseAdminClient
      .from("profiles")
      .select("id, full_name")
      .in("id", ownerIds);
    for (const p of profiles ?? []) {
      ownerNames[p.id] = p.full_name ?? null;
    }
  }

  return {
    firms:
      firms?.map((firm) => ({
        id: firm.id,
        name: firm.name,
        contact_email: firm.contact_email,
        owner_id: firm.owner_id,
        created_at: firm.created_at,
        owner_name: firm.owner_id ? ownerNames[firm.owner_id] ?? null : null,
      })) ?? [],
  };
}

/**
 * List all users (profiles) with firm info (super admin only)
 */
export async function listAllUsers(): Promise<
  | {
      users: Array<{
        id: string;
        full_name: string | null;
        email: string | null;
        role: string | null;
        firm_id: string | null;
        firm_name: string | null;
        is_firm_owner: boolean;
        is_super_admin: boolean;
        is_blocked: boolean;
        created_at: string;
      }>;
    }
  | ActionState
> {
  const adminCheck = await verifySuperAdmin();
  if ("message" in adminCheck) {
    return adminCheck;
  }

  const { supabaseAdminClient } = await import("@/lib/supabase/admin");

  const { data: profiles, error } = await supabaseAdminClient
    .from("profiles")
    .select("id, full_name, role, firm_id, is_super_admin, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    return { message: publicError("Failed to fetch users", error) };
  }

  const firmIds = [...new Set((profiles ?? []).map((p) => p.firm_id).filter(Boolean) as string[])];
  const firmsData: Record<
    string,
    { name: string; owner_id: string | null }
  > = {};

  if (firmIds.length > 0) {
    const { data: firms } = await supabaseAdminClient
      .from("firms")
      .select("id, name, owner_id")
      .in("id", firmIds);
    for (const f of firms ?? []) {
      firmsData[f.id] = {
        name: f.name,
        owner_id: f.owner_id,
      };
    }
  }

  const emails: Record<string, string | null> = {};
  const blocked = new Set<string>();
  let page = 1;
  const perPage = 1000;
  let hasMore = true;
  while (hasMore) {
    const { data } = await supabaseAdminClient.auth.admin.listUsers({ page, perPage });
    for (const u of data.users ?? []) {
      if (u.email) emails[u.id] = u.email;
      if (u.banned_until && new Date(u.banned_until) > new Date()) blocked.add(u.id);
    }
    hasMore = (data.users?.length ?? 0) === perPage;
    page++;
  }

  return {
    users:
      profiles?.map((p) => {
        const firm = p.firm_id ? firmsData[p.firm_id] : null;
        const isFirmOwner = firm?.owner_id === p.id;
        return {
          id: p.id,
          full_name: p.full_name ?? null,
          email: emails[p.id] ?? null,
          role: p.role ?? null,
          firm_id: p.firm_id ?? null,
          firm_name: firm?.name ?? null,
          is_firm_owner: isFirmOwner,
          is_super_admin: p.is_super_admin,
          is_blocked: blocked.has(p.id),
          created_at: p.created_at,
        };
      }) ?? [],
  };
}

/**
 * Get firm details (super admin only)
 */
export async function getFirmDetails(
  firmId: string,
): Promise<
  | {
      firm: {
        id: string;
        name: string;
        contact_email: string | null;
        contact_phone: string | null;
        address: string | null;
        owner_id: string | null;
        created_at: string;
        owner_name: string | null;
        owner_email: string | null;
        team_member_count: number;
        matter_count: number;
        client_count: number;
      };
    }
  | ActionState
> {
  const adminCheck = await verifySuperAdmin();
  if ("message" in adminCheck) {
    return adminCheck;
  }

  const { supabaseAdminClient } = await import("@/lib/supabase/admin");

  // Get firm using admin client to bypass RLS
  const { data: firm, error: firmError } = await supabaseAdminClient
    .from("firms")
    .select("id, name, contact_email, contact_phone, address, owner_id, created_at")
    .eq("id", firmId)
    .single();

  if (firmError || !firm) {
    return { message: "Firm not found" };
  }

  let ownerName: string | null = null;
  if (firm.owner_id) {
    const { data: ownerProfile } = await supabaseAdminClient
      .from("profiles")
      .select("full_name")
      .eq("id", firm.owner_id)
      .maybeSingle();
    ownerName = ownerProfile?.full_name ?? null;
  }

  // Get counts
  const [teamCount, matterCount, clientCount] = await Promise.all([
    supabaseAdminClient
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("firm_id", firmId),
    supabaseAdminClient
      .from("matters")
      .select("id", { count: "exact", head: true })
      .eq("firm_id", firmId),
    supabaseAdminClient
      .from("clients")
      .select("id", { count: "exact", head: true })
      .eq("firm_id", firmId),
  ]);

  // Get owner email from auth.users using admin client
  let ownerEmail: string | null = null;
  if (firm.owner_id) {
    const { data: authUser } = await supabaseAdminClient.auth.admin.getUserById(firm.owner_id);
    ownerEmail = authUser?.user?.email ?? null;
  }

  return {
    firm: {
      id: firm.id,
      name: firm.name,
      contact_email: firm.contact_email,
      contact_phone: firm.contact_phone,
      address: firm.address,
      owner_id: firm.owner_id,
      created_at: firm.created_at,
      owner_name: ownerName,
      owner_email: ownerEmail,
      team_member_count: teamCount.count ?? 0,
      matter_count: matterCount.count ?? 0,
      client_count: clientCount.count ?? 0,
    },
  };
}
