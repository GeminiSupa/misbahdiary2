"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { supabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSuperAdmin } from "@/lib/server/access-control";
import { CARD_BUCKET, deleteCard } from "@/lib/server/lawyer-listings";
import { createNotification } from "@/lib/server/notifications";
import { publicError } from "@/lib/server/public-error";

type Result = { success: boolean; message?: string };

const reviewSchema = z
  .object({
    id: z.uuid(),
    /** The version the admin was looking at. */
    revision: z.number().int(),
    decision: z.enum(["approve", "publish_unchecked", "request_changes", "suspend", "lift_suspension"]),
    note: z.string().trim().max(500),
    licenceConfirmed: z.boolean(),
  })
  .refine((v) => v.decision !== "approve" || v.licenceConfirmed, "Confirm that you checked the licence first.")
  .refine((v) => !["request_changes", "suspend"].includes(v.decision) || v.note.length >= 5, "Write a short reason for the lawyer.");

export type ReviewInput = z.infer<typeof reviewSchema>;

async function requireSuperAdmin(): Promise<string | null> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user && (await isSuperAdmin(user.id)) ? user.id : null;
}

/** Letters and digits only, as in the database index on live licences. */
const plainLicence = (value: string) => value.replace(/[^A-Za-z0-9]/g, "").toUpperCase();

/** Which statuses each decision may start from. */
const FROM: Record<ReviewInput["decision"], string[]> = {
  // "approved" too: a live lawyer may send a card later, or lose the badge.
  approve: ["pending", "approved"],
  publish_unchecked: ["pending", "approved"],
  request_changes: ["pending"],
  suspend: ["pending", "approved", "changes_requested"],
  lift_suspension: ["suspended"],
};

export async function reviewListing(input: ReviewInput): Promise<Result> {
  const adminId = await requireSuperAdmin();
  if (!adminId) return { success: false, message: "Access denied." };

  const parsed = reviewSchema.safeParse(input);
  if (!parsed.success) return { success: false, message: parsed.error.issues[0].message };
  const { id, revision, decision, note } = parsed.data;

  const { data: listing, error: loadError } = await supabaseAdminClient
    .from("lawyer_listings")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (loadError) return { success: false, message: publicError("Could not load the listing", loadError) };
  if (!listing || listing.revision !== revision || !FROM[decision].includes(listing.status)) {
    return { success: false, message: "This listing changed since you opened it. Reload the page and look again." };
  }
  if (decision === "approve" && !listing.card_path && !listing.licence_checked_at) {
    return { success: false, message: "There is no bar card to check. Ask the lawyer to send one." };
  }

  if (decision === "publish_unchecked") {
    // Two people cannot hold one licence, so the unchecked one is likely wrong or false.
    const { data: checked, error: checkedError } = await supabaseAdminClient
      .from("lawyer_listings")
      .select("*")
      .eq("bar_council", listing.bar_council)
      .eq("status", "approved")
      .not("licence_checked_at", "is", null)
      .neq("id", id);
    if (checkedError) return { success: false, message: publicError("Could not compare licences", checkedError) };
    // In the USA two states can give the same number.
    const licence = (row: object) => {
      const { licence_number, licence_region } = row as { licence_number: string; licence_region?: string | null };
      return `${licence_region ?? ""}:${plainLicence(licence_number)}`;
    };
    if (checked.some((other) => licence(other) === licence(listing))) {
      return { success: false, message: "A lawyer with a badge already uses this licence number. Check who the licence belongs to." };
    }
  }

  const now = new Date().toISOString();
  const changes = {
    approve: { status: "approved", licence_checked_at: listing.card_path ? now : listing.licence_checked_at, review_note: null },
    publish_unchecked: { status: "approved", licence_checked_at: null, review_note: note || null },
    request_changes: { status: "changes_requested", review_note: note },
    // After a suspension the licence has to be proved again.
    suspend: { status: "suspended", licence_checked_at: null, review_note: note },
    lift_suspension: { status: "changes_requested", review_note: note || "Your listing can be sent again for checking." },
  }[decision];

  const { data: updated, error } = await supabaseAdminClient
    .from("lawyer_listings")
    .update({ ...changes, card_path: null, reviewed_by: adminId, reviewed_at: now, revision: revision + 1 })
    .eq("id", id)
    .eq("revision", revision)
    .select("id")
    .maybeSingle();
  if (error?.code === "23505") {
    return { success: false, message: "Another live listing already uses this licence number. Check both before approving." };
  }
  if (error) return { success: false, message: publicError("Could not save the decision", error) };
  if (!updated) return { success: false, message: "This listing changed since you opened it. Reload the page and look again." };

  await deleteCard(listing.card_path);

  const { data: profile } = await supabaseAdminClient
    .from("profiles")
    .select("firm_id")
    .eq("id", listing.user_id)
    .maybeSingle();
  if (profile?.firm_id) {
    await createNotification({
      firmId: profile.firm_id,
      userId: listing.user_id,
      title: {
        approve: "Your public listing is live with a licence badge",
        publish_unchecked: "Your public listing is live without a licence badge",
        request_changes: "Your public listing needs changes",
        suspend: "Your public listing was suspended",
        lift_suspension: "You can send your public listing again",
      }[decision],
      message: note || null,
      link: "/my-listing",
    });
  }

  revalidatePath("/admin/lawyers");
  revalidatePath("/sitemap.xml");
  return { success: true };
}

/** A link to the private bar card that works for one minute. */
export async function getCardUrl(id: string): Promise<{ url?: string; message?: string }> {
  if (!(await requireSuperAdmin())) return { message: "Access denied." };
  if (!z.uuid().safeParse(id).success) return { message: "Listing not found." };

  const { data: listing } = await supabaseAdminClient.from("lawyer_listings").select("card_path").eq("id", id).maybeSingle();
  if (!listing?.card_path) return { message: "There is no bar card on file." };
  const { data, error } = await supabaseAdminClient.storage.from(CARD_BUCKET).createSignedUrl(listing.card_path, 60);
  if (error) return { message: publicError("Could not open the bar card", error) };
  return { url: data.signedUrl };
}
