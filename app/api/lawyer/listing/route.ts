import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { supabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { CARD_BUCKET, canBeListed, createListingSlug, deleteCard } from "@/lib/server/lawyer-listings";
import { publicError } from "@/lib/server/public-error";
import { isRateLimited } from "@/lib/server/rate-limit";
import {
  MAX_CARD_BYTES,
  detectCardType,
  lawyerListingSchema,
  normalizePakistaniPhone,
} from "@/lib/validation/lawyer-listing";

const fail = (message: string, status: number, fieldErrors?: Record<string, string[] | undefined>) =>
  NextResponse.json({ success: false, message, fieldErrors }, { status });

async function getAdvocate() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: fail("Please sign in again.", 401) };

  const { data: profile } = await supabase.from("profiles").select("firm_id, role").eq("id", user.id).maybeSingle();
  if (!canBeListed(profile)) return { error: fail("Only advocates can have a public listing.", 403) };
  return { userId: user.id };
}

/** Creates or updates the signed-in advocate's own listing. A route, not an action, because it carries a file. */
export async function POST(request: Request) {
  const advocate = await getAdvocate();
  if (advocate.error) return advocate.error;
  const { userId } = advocate;

  if (await isRateLimited(`lawyer-listing:${userId}`, 60 * 60, 15)) {
    return fail("Too many changes in a short time. Please try again in an hour.", 429);
  }

  let values: unknown;
  let card: File | null = null;
  try {
    const form = await request.formData();
    values = JSON.parse(String(form.get("values")));
    const file = form.get("card");
    if (file instanceof File && file.size > 0) card = file;
  } catch {
    return fail("The form could not be read. Please try again.", 400);
  }

  const parsed = lawyerListingSchema.safeParse(values);
  if (!parsed.success) {
    return fail("Please check the highlighted fields.", 400, parsed.error.flatten().fieldErrors);
  }
  const input = parsed.data;

  let cardBytes: Uint8Array | null = null;
  let cardType: { mime: string; ext: string } | null = null;
  if (card) {
    if (card.size > MAX_CARD_BYTES) return fail("The bar card file must be under 4 MB.", 400);
    cardBytes = new Uint8Array(await card.arrayBuffer());
    cardType = detectCardType(cardBytes);
    if (!cardType) return fail("Upload the bar card as a JPG, PNG or PDF.", 400);
  }

  const { data: existing, error: loadError } = await supabaseAdminClient
    .from("lawyer_listings")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();
  if (loadError) return fail(publicError("Could not load your listing", loadError), 500);
  if (existing?.status === "suspended") {
    return fail("This listing is suspended. Please contact us.", 403);
  }

  const identity = {
    full_name: input.fullName,
    enrolled_as: input.enrolledAs,
    bar_council: input.barCouncil,
    licence_number: input.licenceNumber,
    enrolment_year: input.enrolmentYear,
  };
  const reviewedText = {
    area: input.area || null,
    qualifications: input.qualifications || null,
    public_office: input.publicOffice || null,
  };
  const changed = (fields: Record<string, string | number | null>) =>
    !existing || Object.entries(fields).some(([key, value]) => existing[key as keyof typeof existing] !== value);

  // The badge belongs to the exact name and licence that were checked. The card
  // is optional: without a check the listing simply has no badge.
  const sameIdentity = !changed(identity);
  const licenceStillChecked = Boolean(existing?.licence_checked_at) && sameIdentity;
  // Sending a card does not take a live listing down; it waits in the admin's queue.
  const staysLive = existing?.status === "approved" && sameIdentity && !changed(reviewedText);
  // An old card must not vouch for a new name or licence.
  const dropOldCard = Boolean(existing?.card_path) && (Boolean(card) || !sameIdentity);

  let newCardPath: string | null = null;
  if (cardBytes && cardType) {
    newCardPath = `${userId}/${randomUUID()}.${cardType.ext}`;
    const { error } = await supabaseAdminClient.storage
      .from(CARD_BUCKET)
      .upload(newCardPath, cardBytes, { contentType: cardType.mime });
    if (error) return fail(publicError("Could not upload the bar card", error), 500);
  }

  const now = new Date().toISOString();
  const row = {
    ...identity,
    ...reviewedText,
    city: input.city,
    other_cities: input.otherCities,
    courts: input.courts,
    practice_areas: input.practiceAreas,
    languages: input.languages,
    phone: normalizePakistaniPhone(input.phone)!,
    phone_on_whatsapp: input.phoneOnWhatsapp,
    consent_at: now,
    ...(newCardPath || dropOldCard ? { card_path: newCardPath } : {}),
    ...(staysLive
      ? newCardPath
        ? { submitted_at: now }
        : {}
      : {
          status: "pending",
          submitted_at: now,
          review_note: null,
          licence_checked_at: licenceStillChecked ? existing!.licence_checked_at : null,
        }),
  };

  const table = supabaseAdminClient.from("lawyer_listings");
  const { data: saved, error: saveError } = existing
    ? await table
        .update({ ...row, revision: existing.revision + 1 })
        .eq("id", existing.id)
        // Someone (an admin, or another tab) changed it meanwhile: do not overwrite that.
        .eq("revision", existing.revision)
        .select("slug, status")
        .maybeSingle()
    : await table
        .insert({ ...row, user_id: userId, slug: createListingSlug(input.fullName) })
        .select("slug, status")
        .maybeSingle();

  if (saveError || !saved) {
    await deleteCard(newCardPath);
    if (saveError) return fail(publicError("Could not save your listing", saveError), 500);
    return fail("Your listing changed while you were editing. Reload the page and try again.", 409);
  }
  if (dropOldCard) await deleteCard(existing?.card_path);

  revalidatePath("/sitemap.xml");
  return NextResponse.json({ success: true, status: saved.status });
}

/** Removes the listing and any bar card file straight away. */
export async function DELETE() {
  const advocate = await getAdvocate();
  if (advocate.error) return advocate.error;

  const { data: removed, error } = await supabaseAdminClient
    .from("lawyer_listings")
    .delete()
    .eq("user_id", advocate.userId)
    .neq("status", "suspended")
    .select("card_path")
    .maybeSingle();
  if (error) return fail(publicError("Could not remove your listing", error), 500);
  if (!removed) return fail("There is no listing you can remove. If it is suspended, please contact us.", 404);

  await deleteCard(removed.card_path);
  revalidatePath("/sitemap.xml");
  return NextResponse.json({ success: true });
}
