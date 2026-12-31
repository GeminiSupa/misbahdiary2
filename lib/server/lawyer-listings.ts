import "server-only";
import { randomBytes, createHash } from "node:crypto";
import { cache } from "react";
import { supabaseAdminClient } from "@/lib/supabase/admin";
import type { SupabaseClient } from "@supabase/supabase-js";
import { barCouncils } from "@/lib/constants/directory";
import { pakistanDate } from "@/lib/time";

export const CARD_BUCKET = "licence_cards";
export const LISTINGS_PER_PAGE = 20;

/** The only columns that may leave the server for visitors. Never add licence_number, card_path or review fields. */
const PUBLIC_COLUMNS =
  "slug, full_name, enrolled_as, bar_council, enrolment_year, city, other_cities, area, courts, practice_areas, languages, qualifications, public_office, phone, phone_on_whatsapp, licence_checked_at" as const;

export type PublicListing = {
  slug: string;
  full_name: string;
  enrolled_as: string;
  bar_council: string;
  enrolment_year: number;
  city: string;
  other_cities: string[];
  area: string | null;
  courts: string[];
  practice_areas: string[];
  languages: string[];
  qualifications: string | null;
  public_office: string | null;
  phone: string;
  phone_on_whatsapp: boolean;
  licence_checked_at: string | null;
};

export type ListingFilters = {
  city?: string;
  area?: string;
  court?: string;
  practice?: string;
  language?: string;
  /** "1" keeps only lawyers who take WhatsApp, which suits clients abroad. */
  whatsapp?: string;
  /** "1" keeps only lawyers with the licence badge. */
  checked?: string;
};

/**
 * Approved listings that match, in an order that changes every day. No lawyer
 * can buy or earn a higher place, which keeps the directory a plain listing.
 */
export async function searchListings(filters: ListingFilters, page: number) {
  let query = supabaseAdminClient.from("lawyer_listings").select(PUBLIC_COLUMNS).eq("status", "approved").in("bar_council", barCouncils);
  if (filters.city) query = query.contains("cities", [filters.city]);
  if (filters.court) query = query.contains("courts", [filters.court]);
  if (filters.practice) query = query.contains("practice_areas", [filters.practice]);
  if (filters.language) query = query.contains("languages", [filters.language]);
  if (filters.checked) query = query.not("licence_checked_at", "is", null);
  if (filters.whatsapp) query = query.eq("phone_on_whatsapp", true);
  if (filters.area) query = query.ilike("area", `%${filters.area.replace(/[\\%_*]/g, "")}%`);

  const { data, error } = await query.limit(1000);
  if (error) {
    console.error("[Lawyer directory search]", error.message);
    return { listings: [] as PublicListing[], total: 0, failed: true };
  }

  return { ...pageOf(data as PublicListing[], page), total: data.length, failed: false };
}

/** One page, in an order that changes every day. */
function pageOf<T extends { slug: string }>(rows: T[], page: number) {
  const today = pakistanDate();
  const place = (slug: string) => createHash("sha256").update(`${today}:${slug}`).digest("hex");
  const ordered = rows
    .map((listing) => ({ listing, key: place(listing.slug) }))
    .sort((a, b) => (a.key < b.key ? -1 : 1))
    .map(({ listing }) => listing);
  const start = (page - 1) * LISTINGS_PER_PAGE;
  return { listings: ordered.slice(start, start + LISTINGS_PER_PAGE) };
}

/** Public too, for lawyers outside Pakistan. */
export type AbroadColumns = {
  country: string;
  licence_region: string | null;
  licence_expires_on: string | null;
  organisation: string | null;
  supervised_by: string | null;
  services: string[];
  fee_options: string[];
  meeting_options: string[];
  whole_country: boolean;
  interpreter: boolean;
  takes_detained: boolean;
  accepting_cases: boolean;
};
export type AbroadListing = PublicListing & AbroadColumns;
const ABROAD_COLUMNS =
  "country, licence_region, licence_expires_on, organisation, supervised_by, services, fee_options, meeting_options, whole_country, interpreter, takes_detained, accepting_cases";

/** A badge is worth nothing once the licence has run out. */
const withCurrentBadge = <T extends PublicListing & Partial<AbroadColumns>>(listing: T): T =>
  listing.licence_expires_on && listing.licence_expires_on < pakistanDate() ? { ...listing, licence_checked_at: null } : listing;

export type AbroadFilters = { state?: string; service?: string; language?: string; fee?: string; detained?: string; checked?: string; city?: string };

/** Immigration lawyers of some countries. The same rules as above: no paid places. */
export async function searchAbroad(countries: readonly string[], filters: AbroadFilters, page: number) {
  let query = (supabaseAdminClient as unknown as SupabaseClient)
    .from("lawyer_listings").select(`${PUBLIC_COLUMNS}, ${ABROAD_COLUMNS}`)
    .eq("status", "approved").eq("accepting_cases", true).in("country", [...countries]);
  if (filters.service) query = query.contains("services", [filters.service]);
  if (filters.language) query = query.contains("languages", [filters.language]);
  if (filters.fee) query = query.contains("fee_options", [filters.fee]);
  if (filters.detained) query = query.eq("takes_detained", true);
  if (filters.checked) query = query.not("licence_checked_at", "is", null);
  // US immigration law is federal: a lawyer of any state may act in all of them.
  if (filters.state) query = query.or(`licence_region.eq."${filters.state}",whole_country.is.true`);
  if (filters.city) query = query.or(`city.ilike."%${filters.city.replace(/[^\p{L}\p{M}\s'-]/gu, "")}%",whole_country.is.true`);

  const { data, error } = await query.limit(1000);
  if (error) {
    console.error("[Immigration lawyer search]", error.message);
    return { listings: [] as AbroadListing[], total: 0, failed: true };
  }
  const rows = (data as unknown as AbroadListing[]).map(withCurrentBadge).filter((listing) => !filters.checked || listing.licence_checked_at);
  return { ...pageOf(rows, page), total: rows.length, failed: false };
}

const VISIBLE = [PUBLIC_COLUMNS, ABROAD_COLUMNS].join(", ").split(", ");

/** The columns for lawyers abroad are missing until the 20261231 update, so everything is read here and only the public part leaves. */
export const getPublicListing = cache(async (slug: string): Promise<(PublicListing & Partial<AbroadColumns>) | null> => {
  if (!/^[a-z0-9-]{3,100}$/.test(slug)) return null;
  const { data, error } = await supabaseAdminClient.from("lawyer_listings").select("*").eq("status", "approved").eq("slug", slug).maybeSingle();
  // A database fault must not look like a removed page to search engines.
  if (error) throw new Error(`Could not load listing: ${error.message}`);
  if (!data) return null;
  return withCurrentBadge(Object.fromEntries(Object.entries(data).filter(([column]) => VISIBLE.includes(column))) as PublicListing);
});

export async function getListingSitemapEntries(): Promise<{ slug: string; updated_at: string }[]> {
  const { data, error } = await supabaseAdminClient
    .from("lawyer_listings")
    .select("slug, updated_at")
    .eq("status", "approved")
    .limit(1000);
  if (error) {
    console.error("[Lawyer directory sitemap]", error.message);
    return [];
  }
  return data;
}

/** Roles that can hold a bar licence. Staff, paralegals and portal clients cannot be listed. */
const ADVOCATE_ROLES = ["principal_partner", "associate", "of_counsel"];
export const canBeListed = (profile: { firm_id: string | null; role: string | null } | null) =>
  Boolean(profile?.firm_id && profile.role && ADVOCATE_ROLES.includes(profile.role));

export function createListingSlug(fullName: string): string {
  const name = fullName.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
  return `${name || "advocate"}-${randomBytes(3).toString("hex")}`;
}

/** Best effort: a leftover private file is logged, never a reason to fail the request. */
export async function deleteCard(path: string | null | undefined) {
  if (!path) return;
  const { error } = await supabaseAdminClient.storage.from(CARD_BUCKET).remove([path]);
  if (error) console.error("[Could not delete a bar card file]", error.message);
}
