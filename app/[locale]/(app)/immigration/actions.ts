"use server";

import { revalidatePath } from "next/cache";
import { countryByCode, regionOf, COUNTRIES } from "@/lib/immigration/countries";
import {
  ARRIVAL_MANNERS, CARE_NEEDS, CHECKLIST_STATUS, DECISIONS, FUNDING, GROUNDS, RELATIONS, RELEASE, ROUTES, STAGES, STARTER_PAPERS, type ChecklistStatus,
} from "@/lib/immigration/case-options";
import { isDay, ruleByKey } from "@/lib/immigration/deadlines";
import { getFirmPlace } from "@/lib/server/firm-place";
import { fail, getMember, officeError, type Result, type Values } from "@/lib/server/office";
import { supabaseAdminClient } from "@/lib/supabase/admin";
import { zoneDate } from "@/lib/time";
import type { SupabaseClient } from "@supabase/supabase-js";

const done = (matterId: string): Result => {
  revalidatePath(`/cases/${matterId}`);
  revalidatePath("/immigration");
  return { success: true };
};
const words = (value: string | undefined, max: number) => (value ?? "").trim().slice(0, max) || null;
const day = (value: string | undefined) => (isDay(value) ? value : null);
const pick = (options: readonly string[], value: string | undefined) => (value && options.includes(value) ? value : null);
const several = (options: readonly string[], value: string | undefined) => (value ?? "").split("|").filter((item) => options.includes(item));
const yes = (value: string | undefined) => value === "yes";

/** The three forms of an immigration case. Each saves only its own columns. */
const FORMS = {
  claim: (v: Values, country: string) => ({
    route: pick(ROUTES, v.route) ?? ROUTES[0],
    stage: pick(STAGES[regionOf(country)], v.stage) ?? STAGES[regionOf(country)][0],
    registered_on: day(v.registered_on), filed_on: day(v.filed_on), grounds: several(GROUNDS, v.grounds),
    person_ref: words(v.person_ref, 60), case_ref: words(v.case_ref, 60), appeal_ref: words(v.appeal_ref, 60),
    office: words(v.office, 160), judge: words(v.judge, 120), representation_filed_on: day(v.representation_filed_on),
    decision: pick(DECISIONS, v.decision), decided_on: day(v.decided_on),
  }),
  person: (v: Values) => ({
    nationality: words(v.nationality, 80), other_nationality: words(v.other_nationality, 80), date_of_birth: day(v.date_of_birth),
    language: words(v.language, 60), interpreter_needed: yes(v.interpreter_needed), interpreter_note: words(v.interpreter_note, 200),
    safe_contact: words(v.safe_contact, 300), care_needs: several(CARE_NEEDS, v.care_needs),
  }),
  stay: (v: Values) => ({
    arrived_on: day(v.arrived_on), arrival_place: words(v.arrival_place, 120), arrival_manner: pick(ARRIVAL_MANNERS, v.arrival_manner),
    permission: words(v.permission, 120), permission_expires_on: day(v.permission_expires_on),
    detained: yes(v.detained), detained_at: yes(v.detained) ? words(v.detained_at, 200) : null, release_status: pick(RELEASE, v.release_status),
    work_permit_filed_on: day(v.work_permit_filed_on), work_permit_expires_on: day(v.work_permit_expires_on),
    funding: pick(FUNDING, v.funding), funding_ref: words(v.funding_ref, 60),
  }),
};
export type ImmigrationForm = "claim" | "person" | "stay";

export async function saveImmigration(matterId: string, form: ImmigrationForm, v: Values): Promise<Result> {
  const { db, firmId, userId } = await getMember();
  const { data: now } = await db.from("immigration_cases").select("country, stage").eq("matter_id", matterId).maybeSingle();
  if (!now || !Object.hasOwn(FORMS, form)) return fail("This case could not be found.");
  const { data, error } = await db.from("immigration_cases").update({ ...FORMS[form](v, now.country), updated_by: userId }).eq("matter_id", matterId).select("matter_id");
  if (error) return officeError("Could not save the case", error);
  if (!data.length) return fail("This case could not be found.");
  // The timeline keeps when each stage was reached.
  if (form === "claim" && v.stage && v.stage !== now.stage) {
    const { zone } = await getFirmPlace();
    await db.from("case_histories").insert({ firm_id: firmId, matter_id: matterId, date: zoneDate(zone), details: v.stage, stage: "Immigration", updated_by: userId });
  }
  return done(matterId);
}

/** Turns an ordinary case into an immigration case. */
export async function addImmigration(matterId: string, v: Values): Promise<Result> {
  const { db, userId } = await getMember();
  const place = await getFirmPlace();
  const country = countryByCode(v.country)?.code ?? place.country;
  const { error } = await db.from("immigration_cases").insert({ matter_id: matterId, country, route: pick(ROUTES, v.route) ?? ROUTES[0], stage: STAGES[regionOf(country)][0], updated_by: userId });
  if (error) return officeError("Could not save the case", error);
  return done(matterId);
}

/** Client, case and immigration details in one step. Also from an enquiry. */
export async function openImmigrationCase(enquiryId: string | null, v: Values): Promise<Result & { matterId?: string }> {
  const { db, firmId, userId } = await getMember();
  const { country: home, zone } = await getFirmPlace();
  const country = COUNTRIES.some((item) => item.code === v.country) ? v.country : home;
  const region = regionOf(country);
  let clientId = v.client;
  let newClient = false;
  if (clientId === "new") {
    const name = words(v.name, 120);
    if (!name) return fail("Enter the name of the client.");
    const { data, error } = await db.from("clients")
      .insert({ firm_id: firmId, created_by: userId, type: "individual", representation: "self", full_name: name, name, email: words(v.email, 254), phone: words(v.phone, 25), country: countryByCode(country)?.name ?? null })
      .select("id").single();
    if (error) return error.code === "23505" ? fail("This client is already in your list. Choose them there.") : officeError("Could not create client", error);
    clientId = data.id;
    newClient = true;
  }
  const undo = async (matterId?: string) => {
    if (matterId) await db.from("matters").delete().eq("id", matterId);
    if (newClient) await db.from("clients").delete().eq("id", clientId);
  };
  // The date the person called most important must not get lost on the way into the case.
  const enquiries = (supabaseAdminClient as unknown as SupabaseClient).from("listing_enquiries");
  const { data: enquiry } = enquiryId ? await enquiries.select("key_date, key_date_kind").eq("id", enquiryId).eq("lawyer_id", userId).maybeSingle() : { data: null };
  const given = (kind: string) => (enquiry?.key_date_kind === kind ? (enquiry.key_date as string) : null);
  const [arrived, decided] = [given("Arrival in the country"), given("Decision or refusal letter")];
  const upcoming = enquiry?.key_date && !arrived && !decided && enquiry.key_date >= zoneDate(zone) ? enquiry : null;
  const route = pick(ROUTES, v.route) ?? ROUTES[0];
  const { data: matter, error } = await db.from("matters")
    .insert({
      firm_id: firmId, client_id: clientId, matter_type: "litigation", matter_status: "pending", case_type: "other", case_type_other: "Immigration and asylum",
      court_name: words(v.office, 160), assigned_attorneys: [userId], created_by: userId, updated_by: userId,
    })
    .select("id").single();
  if (error) {
    await undo();
    return officeError("Could not create the matter", error);
  }
  const matterId = matter.id as string;
  const { error: detailError } = await db.from("immigration_cases").insert({
    matter_id: matterId, country, route, stage: pick(STAGES[region], v.stage) ?? STAGES[region][0],
    nationality: words(v.nationality, 80), language: words(v.language, 60), interpreter_needed: yes(v.interpreter_needed), safe_contact: words(v.safe_contact, 300),
    arrived_on: day(v.arrived_on) ?? arrived, decided_on: decided, detained: yes(v.detained), office: words(v.office, 160), updated_by: userId,
  });
  if (detailError) {
    await undo(matterId);
    return officeError("Could not save the case", detailError);
  }
  await Promise.all([
    db.from("finances").insert({ firm_id: firmId, matter_id: matterId, fee_total: 0, fee_paid: 0 }),
    db.from("case_histories").insert({ firm_id: firmId, matter_id: matterId, date: zoneDate(zone), details: "Matter created", stage: "Intake", updated_by: userId }),
    yes(v.papers) ? db.from("matter_checklist").insert(starter(matterId, country)) : null,
    upcoming
      ? db.from("matter_deadlines").insert({
          matter_id: matterId, title: upcoming.key_date_kind ?? "Most important date", due_on: upcoming.key_date, assigned_to: userId, created_by: userId,
          note: "The client gave this date. Check it against their papers.",
        })
      : null,
    // Only the lawyer it was sent to can link it.
    enquiryId ? enquiries.update({ matter_id: matterId }).eq("id", enquiryId).eq("lawyer_id", userId) : null,
  ]);
  revalidatePath("/", "layout");
  return { success: true, matterId };
}

// Deadlines, for every kind of case

export async function addDeadline(matterId: string, v: Values): Promise<Result> {
  const { db, userId } = await getMember();
  const rule = ruleByKey(v.rule);
  const title = words(v.title, 200) ?? rule?.title;
  if (!title) return fail("Enter what has to be done.");
  if (!isDay(v.due)) return fail("Choose a date");
  const { error } = await db.from("matter_deadlines").insert({
    matter_id: matterId, title, due_on: v.due, rule: rule?.key ?? null, counted_from: rule ? day(v.from) : null, note: words(v.note, 1000),
    assigned_to: v.person || null, share_with_client: yes(v.share), created_by: userId,
  });
  if (error) return officeError("Could not save the deadline", error);
  return done(matterId);
}

export async function setDeadlineDone(matterId: string, id: string, finished: boolean): Promise<Result> {
  const { db } = await getMember();
  const { data, error } = await db.from("matter_deadlines").update({ done_at: finished ? new Date().toISOString() : null }).eq("id", id).select("id");
  if (error) return officeError("Could not save the deadline", error);
  return data.length ? done(matterId) : fail("This deadline was already removed.");
}

export async function deleteDeadline(matterId: string, id: string): Promise<Result> {
  const { db } = await getMember();
  const { error } = await db.from("matter_deadlines").delete().eq("id", id);
  return error ? officeError("Could not delete the deadline", error) : done(matterId);
}

// Papers

const starter = (matterId: string, country: string) => STARTER_PAPERS[regionOf(country)].map(([title, needs_translation]) => ({ matter_id: matterId, title, needs_translation }));

export async function addStarterPapers(matterId: string): Promise<Result> {
  const { db } = await getMember();
  const [{ data: now }, { data: have }] = await Promise.all([
    db.from("immigration_cases").select("country").eq("matter_id", matterId).maybeSingle(),
    db.from("matter_checklist").select("title").eq("matter_id", matterId),
  ]);
  if (!now) return fail("This case could not be found.");
  const missing = starter(matterId, now.country).filter((paper) => !have?.some((row) => row.title === paper.title));
  if (!missing.length) return fail("The whole list is already here.");
  const { error } = await db.from("matter_checklist").insert(missing);
  return error ? officeError("Could not save the papers", error) : done(matterId);
}

export async function addPaper(matterId: string, v: Values): Promise<Result> {
  const { db } = await getMember();
  const title = words(v.title, 200);
  if (!title) return fail("Name the paper.");
  const { error } = await db.from("matter_checklist").insert({ matter_id: matterId, title, needs_translation: yes(v.translation), share_with_client: yes(v.share) });
  return error ? officeError("Could not save the papers", error) : done(matterId);
}

export async function setPaperStatus(matterId: string, id: string, status: ChecklistStatus): Promise<Result> {
  if (!Object.hasOwn(CHECKLIST_STATUS, status)) return fail("Choose a status.");
  const { db } = await getMember();
  const { data, error } = await db.from("matter_checklist").update({ status }).eq("id", id).select("id");
  if (error) return officeError("Could not save the papers", error);
  return data.length ? done(matterId) : fail("This paper was already removed.");
}

export async function deletePaper(matterId: string, id: string): Promise<Result> {
  const { db } = await getMember();
  const { error } = await db.from("matter_checklist").delete().eq("id", id);
  return error ? officeError("Could not save the papers", error) : done(matterId);
}

// Family

export async function addRelative(matterId: string, v: Values): Promise<Result> {
  const { db } = await getMember();
  const name = words(v.name, 120);
  if (!name) return fail("Enter a name.");
  const { error } = await db.from("immigration_family").insert({
    matter_id: matterId, full_name: name, relation: pick(RELATIONS, v.relation) ?? "Other relative", date_of_birth: day(v.born),
    nationality: words(v.nationality, 80), lives_in: words(v.lives_in, 120), included: yes(v.included),
  });
  return error ? officeError("Could not save the family member", error) : done(matterId);
}

export async function deleteRelative(matterId: string, id: string): Promise<Result> {
  const { db } = await getMember();
  const { error } = await db.from("immigration_family").delete().eq("id", id);
  return error ? officeError("Could not save the family member", error) : done(matterId);
}
