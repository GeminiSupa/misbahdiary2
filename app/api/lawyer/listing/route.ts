import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { PAKISTAN } from "@/lib/immigration/countries";
import { supabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { CARD_BUCKET, canBeListed, createListingSlug, deleteCard } from "@/lib/server/lawyer-listings";
import { getPlaceOfFirm } from "@/lib/server/firm-place";
import { publicError } from "@/lib/server/public-error";
import { isRateLimited } from "@/lib/server/rate-limit";
import { abroadListingSchema } from "@/lib/validation/abroad-listing";
import { normalizePhone } from "@/lib/validation/enquiry";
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
  return { userId: user.id, firmId: profile!.firm_id! };
}

type Read =
  | { success: false; fieldErrors: Record<string, string[] | undefined> }
  | {
      success: true;
      fullName: string;
      /** The exact person and licence that get checked. */
      identity: Record<string, string | number | null>;
      /** Free text the admin reads before it is public. */
      reviewedText: Record<string, string | null>;
      details: Record<string, string | string[] | boolean | null>;
    };

function readPakistan(values: unknown): Read {
  const parsed = lawyerListingSchema.safeParse(values);
  if (!parsed.success) return { success: false, fieldErrors: parsed.error.flatten().fieldErrors };
  const input = parsed.data;
  return {
    success: true,
    fullName: input.fullName,
    identity: { full_name: input.fullName, enrolled_as: input.enrolledAs, bar_council: input.barCouncil, licence_number: input.licenceNumber, enrolment_year: input.enrolmentYear },
    reviewedText: { area: input.area || null, qualifications: input.qualifications || null, public_office: input.publicOffice || null },
    details: {
      city: input.city,
      other_cities: input.otherCities,
      courts: input.courts,
      practice_areas: input.practiceAreas,
      languages: input.languages,
      phone: normalizePakistaniPhone(input.phone)!,
      phone_on_whatsapp: input.phoneOnWhatsapp,
    },
  };
}

function readAbroad(values: unknown, country: string): Read {
  const parsed = abroadListingSchema(country).safeParse(values);
  if (!parsed.success) return { success: false, fieldErrors: parsed.error.flatten().fieldErrors };
  const input = parsed.data;
  return {
    success: true,
    fullName: input.fullName,
    identity: {
      full_name: input.fullName, enrolled_as: input.enrolledAs, bar_council: input.barCouncil, licence_number: input.licenceNumber, enrolment_year: input.enrolmentYear,
      country, licence_region: country === "US" ? input.licenceRegion || null : null, organisation: input.organisation || null,
    },
    reviewedText: { qualifications: input.qualifications || null },
    details: {
      area: null,
      public_office: null,
      city: input.city,
      other_cities: [],
      courts: input.courts,
      practice_areas: ["Immigration"],
      languages: input.languages,
      phone: normalizePhone(input.phone)!,
      phone_on_whatsapp: input.phoneOnWhatsapp,
      licence_expires_on: input.licenceExpiresOn || null,
      supervised_by: input.supervisedBy || null,
      services: input.services,
      fee_options: input.feeOptions,
      meeting_options: input.meetingOptions,
      whole_country: input.wholeCountry,
      interpreter: input.interpreter,
      takes_detained: input.takesDetained,
      accepting_cases: input.acceptingCases,
    },
  };
}

const NOT_ABROAD = {
  country: PAKISTAN.code, licence_region: null, licence_expires_on: null, organisation: null, supervised_by: null, services: [], fee_options: [], meeting_options: [],
  whole_country: false, interpreter: false, takes_detained: false, accepting_cases: true,
};

/** Creates or updates the signed-in advocate's own listing. A route, not an action, because it carries a file. */
export async function POST(request: Request) {
  const advocate = await getAdvocate();
  if (advocate.error) return advocate.error;
  const { userId, firmId } = advocate;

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

  // The country is the firm's, so nobody can choose easier rules by changing the form.
  const { country } = await getPlaceOfFirm(firmId);
  const read = country === PAKISTAN.code ? readPakistan(values) : readAbroad(values, country);
  if (!read.success) return fail("Please check the highlighted fields.", 400, read.fieldErrors);
  const { fullName, identity, reviewedText, details } = read;

  let cardBytes: Uint8Array | null = null;
  let cardType: { mime: string; ext: string } | null = null;
  if (card) {
    if (card.size > MAX_CARD_BYTES) return fail("The bar card file must be under 4 MB.", 400);
    cardBytes = new Uint8Array(await card.arrayBuffer());
    cardType = detectCardType(cardBytes);
    if (!cardType) return fail("Upload the bar card as a JPG, PNG or PDF.", 400);
  }

  const listings = (supabaseAdminClient as unknown as SupabaseClient).from("lawyer_listings");
  const { data: existing, error: loadError } = await listings.select("*").eq("user_id", userId).maybeSingle();
  if (loadError) return fail(publicError("Could not load your listing", loadError), 500);
  if (existing?.status === "suspended") {
    return fail("This listing is suspended. Please contact us.", 403);
  }

  // Back to Pakistan from another country: the details of that country go.
  const cleared = country === PAKISTAN.code && existing?.country && existing.country !== PAKISTAN.code ? NOT_ABROAD : {};
  const changed = (fields: Record<string, string | number | null>) =>
    !existing || Object.entries(fields).some(([key, value]) => (existing[key] ?? null) !== value);

  // The badge belongs to the exact name and licence that were checked. The card
  // is optional: without a check the listing simply has no badge.
  const sameIdentity = !changed(identity);
  // A renewed licence keeps the listing up, but the new date has to be checked for the badge.
  const renewed = "licence_expires_on" in details && changed({ licence_expires_on: details.licence_expires_on as string | null });
  const licenceStillChecked = Boolean(existing?.licence_checked_at) && sameIdentity && !renewed;
  // Sending a card does not take a live listing down; it waits in the admin's queue.
  const staysLive = existing?.status === "approved" && sameIdentity && !changed(reviewedText);
  // An old card must not vouch for a new name or licence.
  const dropOldCard = Boolean(existing?.card_path) && (Boolean(card) || !sameIdentity || renewed);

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
    ...details,
    ...cleared,
    consent_at: now,
    ...(newCardPath || dropOldCard ? { card_path: newCardPath } : {}),
    ...(staysLive
      ? { ...(newCardPath ? { submitted_at: now } : {}), ...(renewed ? { licence_checked_at: null } : {}) }
      : {
          status: "pending",
          submitted_at: now,
          review_note: null,
          licence_checked_at: licenceStillChecked ? existing.licence_checked_at : null,
        }),
  };

  const { data: saved, error: saveError } = existing
    ? await listings
        .update({ ...row, revision: existing.revision + 1 })
        .eq("id", existing.id)
        // Someone (an admin, or another tab) changed it meanwhile: do not overwrite that.
        .eq("revision", existing.revision)
        .select("slug, status")
        .maybeSingle()
    : await listings
        .insert({ ...row, user_id: userId, slug: createListingSlug(fullName) })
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
