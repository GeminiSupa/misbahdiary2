import "server-only";
import { randomBytes, createHash } from "node:crypto";
import { cache } from "react";
import { supabaseAdminClient } from "@/lib/supabase/admin";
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
  let query = supabaseAdminClient.from("lawyer_listings").select(PUBLIC_COLUMNS).eq("status", "approved");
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

  const today = pakistanDate();
  const place = (slug: string) => createHash("sha256").update(`${today}:${slug}`).digest("hex");
  const ordered = (data as PublicListing[])
    .map((listing) => ({ listing, key: place(listing.slug) }))
    .sort((a, b) => (a.key < b.key ? -1 : 1))
    .map(({ listing }) => listing);
  const start = (page - 1) * LISTINGS_PER_PAGE;
  return { listings: ordered.slice(start, start + LISTINGS_PER_PAGE), total: ordered.length, failed: false };
}

export const getPublicListing = cache(async (slug: string): Promise<PublicListing | null> => {
  if (!/^[a-z0-9-]{3,100}$/.test(slug)) return null;
  const { data, error } = await supabaseAdminClient
    .from("lawyer_listings")
    .select(PUBLIC_COLUMNS)
    .eq("status", "approved")
    .eq("slug", slug)
    .maybeSingle();
  // A database fault must not look like a removed page to search engines.
  if (error) throw new Error(`Could not load listing: ${error.message}`);
  return data as PublicListing | null;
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
