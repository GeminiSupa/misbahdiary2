import { CalendarPlus, ListPlus, Plus, Trash2 } from "lucide-react";
import { scheduleHearing } from "@/app/[locale]/(app)/calendar/actions";
import {
  addImmigration, addPaper, addRelative, addStarterPapers, deletePaper, deleteRelative, saveImmigration,
} from "@/app/[locale]/(app)/immigration/actions";
import { PaperStatus } from "@/components/immigration/paper-status";
import { ActionButton } from "@/components/office/action-button";
import { FormSheet, type Field } from "@/components/office/form-sheet";
import { Card } from "@/components/office/section";
import { StatusPill } from "@/components/ui/status-pill";
import {
  APPOINTMENTS, ARRIVAL_MANNERS, CARE_NEEDS, DECISIONS, FUNDING, GROUNDS, REFERENCES, RELATIONS, RELEASE, ROUTES, STAGES, type ChecklistStatus,
} from "@/lib/immigration/case-options";
import { ABROAD, countryName, regionOf } from "@/lib/immigration/countries";
import { WORLD_LANGUAGES } from "@/lib/immigration/licences";
import { getFirmPlace } from "@/lib/server/firm-place";
import { fail, getMember, type Result, type Values } from "@/lib/server/office";
import { formatDate, formatDateTime } from "@/lib/time";
import { getT } from "#i18n";

const options = (values: readonly string[]) => values.map((value) => ({ value, label: value }));
type Row = Record<string, string | string[] | boolean | null>;

/** The calendar's own check, told in one sentence for this small form. */
async function addAppointment(matterId: string, v: Values): Promise<Result> {
  "use server";
  const result = await scheduleHearing({
    matterId, scheduledAt: v.at, durationMinutes: 60, location: v.place, notes: v.notes, status: "scheduled", kind: APPOINTMENTS.find((kind) => kind === v.kind),
  });
  return result.success ? { success: true } : fail(result.message ?? Object.values(result.fieldErrors ?? {})[0]?.[0] ?? "Could not save. Please try again.");
}

/** Everything about an asylum or immigration case. Shows nothing for other cases of firms in Pakistan. */
export async function ImmigrationCards({ matterId }: { matterId: string }) {
  const t = await getT();
  const { db } = await getMember();
  const place = await getFirmPlace();
  const [details, papers, family, appointments] = await Promise.all([
    db.from("immigration_cases").select("*").eq("matter_id", matterId).maybeSingle(),
    db.from("matter_checklist").select("id, title, status, needs_translation, share_with_client").eq("matter_id", matterId).order("created_at").order("title").limit(200),
    db.from("immigration_family").select("id, full_name, relation, date_of_birth, nationality, lives_in, included").eq("matter_id", matterId).order("created_at"),
    db.from("hearings").select("*").eq("matter_id", matterId).eq("status", "scheduled").gte("scheduled_at", new Date().toISOString()).order("scheduled_at").limit(10),
  ]);
  if (details.error) return null;
  const row = details.data as Row | null;

  if (!row) {
    if (place.country === "PK") return null;
    return (
      <Card
        title="Immigration details"
        action={<FormSheet trigger="Add" icon={<Plus />} size="sm" title="Immigration details" action={addImmigration.bind(null, matterId)} fields={[
          { name: "country", label: "Country of the case", type: "select", defaultValue: place.country, options: ABROAD.map((c) => ({ value: c.code, label: c.name })) },
          { name: "route", label: "Kind of case", type: "select", options: options(ROUTES) },
        ]} />}
      >
        <p className="text-sm text-muted-foreground">{t("Add them if this is an asylum or immigration case: stage, references, deadlines, papers and family.")}</p>
      </Card>
    );
  }

  const country = String(row.country);
  const region = regionOf(country);
  const names = REFERENCES[region];
  const text = (key: string) => (typeof row[key] === "string" ? (row[key] as string) : "");
  const many = (key: string) => ((row[key] as string[] | null) ?? []).join("|");
  const tick = (key: string) => (row[key] ? "yes" : "");
  const date = (key: string) => (text(key) ? t.date(formatDate(text(key))) : null);
  const field = (name: string, label: string, more: Partial<Field> = {}): Field => ({ name, label, optional: true, defaultValue: more.type === "checkbox" ? tick(name) : more.type === "checks" ? many(name) : text(name), ...more });
  const listed = (key: string) => ((row[key] as string[] | null) ?? []).map((entry) => t(entry)).join(t(", ")) || null;

  const claim: Field[] = [
    { ...field("route", "Kind of case", { type: "select", options: options(ROUTES) }), optional: false },
    { ...field("stage", "Stage", { type: "select", options: options(STAGES[region]) }), optional: false },
    field("person_ref", names.person, { maxLength: 60 }), field("case_ref", names.caseNumber, { maxLength: 60 }), field("appeal_ref", names.appeal, { maxLength: 60 }),
    field("office", names.office, { maxLength: 160 }), field("judge", "Judge or officer", { maxLength: 120 }),
    field("representation_filed_on", names.representation, { type: "date" }),
    field("registered_on", "Claim registered on", { type: "date" }), field("filed_on", "Application filed on", { type: "date" }),
    field("grounds", "Grounds", { type: "checks", options: options(GROUNDS) }),
    field("decision", "Decision", { type: "select", options: options(DECISIONS) }), field("decided_on", "Decision date", { type: "date" }),
  ];
  const person: Field[] = [
    field("nationality", "Nationality", { maxLength: 80, hint: "Write “stateless” if they have none." }), field("other_nationality", "Second nationality", { maxLength: 80 }),
    field("date_of_birth", "Date of birth", { type: "date" }), field("language", "Best language", { type: "select", options: options(WORLD_LANGUAGES) }),
    field("interpreter_needed", "Needs an interpreter", { type: "checkbox" }), field("interpreter_note", "Interpreter: dialect or wishes", { maxLength: 200 }),
    field("safe_contact", "Safe way to contact them", { type: "textarea", rows: 2, maxLength: 300, hint: "For example: WhatsApp only, evenings, never write to the shared address." }),
    field("care_needs", "Special needs to tell the authority about", { type: "checks", options: options(CARE_NEEDS) }),
  ];
  const stay: Field[] = [
    field("arrived_on", "Last arrival in the country", { type: "date" }), field("arrival_place", "Where they arrived", { maxLength: 120 }), field("arrival_manner", "How they arrived", { type: "select", options: options(ARRIVAL_MANNERS) }),
    field("permission", "Permission to stay now", { maxLength: 120, placeholder: "None, visa type or permit" }), field("permission_expires_on", "Permission ends on", { type: "date" }),
    field("detained", "In detention now", { type: "checkbox" }), field("detained_at", "Where, and their number there", { maxLength: 200, when: { field: "detained", is: ["yes"] } }),
    field("release_status", "Bond or bail", { type: "select", options: options(RELEASE) }),
    field("work_permit_filed_on", "Work permit asked for on", { type: "date" }), field("work_permit_expires_on", "Work permit ends on", { type: "date" }),
    field("funding", "Who pays", { type: "select", options: options(FUNDING) }), field("funding_ref", "Legal aid number", { maxLength: 60 }),
  ];

  const facts = (rows: [string, string | null][]) => {
    const known = rows.filter(([, value]) => value);
    return known.length ? (
      <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
        {known.map(([label, value]) => (
          <div key={label} className="min-w-0"><dt className="text-sm text-muted-foreground">{t(label)}</dt><dd className="whitespace-pre-line break-words font-medium">{value}</dd></div>
        ))}
      </dl>
    ) : <p className="text-sm text-muted-foreground">{t("Nothing entered yet.")}</p>;
  };
  const change = (form: "claim" | "person" | "stay", title: string, fields: Field[]) =>
    <FormSheet key={text("updated_at")} trigger="Change" size="sm" title={title} fields={fields} action={saveImmigration.bind(null, matterId, form)} />;
  const list = papers.data ?? [];
  const ready = list.filter((paper) => paper.status === "ready" || paper.status === "filed").length;

  return (
    <>
      <Card title="Immigration case" action={change("claim", "Immigration case", claim)}>
        <div className="flex flex-wrap gap-2">
          <StatusPill tone="info">{t(text("stage"))}</StatusPill>
          {row.detained ? <StatusPill tone="danger">{t("In detention")}</StatusPill> : null}
          {row.decision ? <StatusPill>{t(text("decision"))}</StatusPill> : null}
        </div>
        {facts([
          ["Kind of case", `${t(text("route"))}${t(", ")}${t(countryName(country))}`], [names.person, text("person_ref")], [names.caseNumber, text("case_ref")], [names.appeal, text("appeal_ref")],
          [names.office, text("office")], ["Judge or officer", text("judge")], [names.representation, date("representation_filed_on")],
          ["Claim registered on", date("registered_on")], ["Application filed on", date("filed_on")], ["Decision date", date("decided_on")], ["Grounds", listed("grounds")],
        ])}
      </Card>

      <Card title="Appointments" action={<FormSheet trigger="Add" icon={<CalendarPlus />} size="sm" title="Add appointment" intro="Enter the time where your firm works. The client gets an email and a reminder." action={addAppointment.bind(null, matterId)} fields={[
        { name: "kind", label: "What is it?", type: "select", options: options(APPOINTMENTS) }, { name: "at", label: "Date & Time", type: "datetime-local" },
        { name: "place", label: "Place or link", optional: true, maxLength: 200 }, { name: "notes", label: "Notes for the team", type: "textarea", optional: true, maxLength: 1000 },
      ]} />}>
        {appointments.data?.length ? (
          <ul className="divide-y divide-border">
            {appointments.data.map((item) => (
              <li key={item.id} className="py-2.5 first:pt-0 last:pb-0"><p className="font-medium">{t(item.kind ?? "Hearing")}</p><p className="text-sm text-muted-foreground">{[t.date(formatDateTime(item.scheduled_at, place.zone)), item.location].filter(Boolean).join(t(", "))}</p></li>
            ))}
          </ul>
        ) : <p className="text-sm text-muted-foreground">{t("No interview, hearing or fingerprint date yet.")}</p>}
      </Card>

      <Card title="Papers" note={list.length ? t("{0} of {1} ready.", [ready, list.length]) : undefined} action={<FormSheet trigger="Add" icon={<Plus />} size="sm" title="Add a paper" action={addPaper.bind(null, matterId)} fields={[
        { name: "title", label: "Paper", maxLength: 200 }, { name: "translation", label: "Needs a translation", type: "checkbox", optional: true }, { name: "share", label: "Show it to the client in their portal", type: "checkbox", optional: true, defaultValue: "yes" },
      ]} />}>
        {list.length ? (
          <ul className="divide-y divide-border">
            {list.map((paper) => (
              <li key={paper.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0">
                <div className="min-w-0 flex-1 basis-48">
                  <p className="break-words font-medium">{t(paper.title)}</p>
                  <p className="text-sm text-muted-foreground">{[paper.needs_translation ? t("Needs a translation") : null, paper.share_with_client ? null : t("Hidden from the client")].filter(Boolean).join(t(", "))}</p>
                </div>
                <div className="flex items-center gap-1">
                  <PaperStatus matterId={matterId} id={paper.id} title={paper.title} status={paper.status as ChecklistStatus} needsTranslation={paper.needs_translation} />
                  <ActionButton action={deletePaper.bind(null, matterId, paper.id)} label="Delete" icon={<Trash2 />} variant="ghost" />
                </div>
              </li>
            ))}
          </ul>
        ) : <p className="text-sm text-muted-foreground">{t("Keep track of every paper the client has to bring and what still needs a translation.")}</p>}
        <div><ActionButton action={addStarterPapers.bind(null, matterId)} label="Add the usual papers" icon={<ListPlus />} variant="ghost" /></div>
      </Card>

      <Card title="The person" action={change("person", "The person", person)}>
        {facts([
          ["Nationality", [text("nationality"), text("other_nationality")].filter(Boolean).join(t(", "))], ["Date of birth", date("date_of_birth")],
          ["Best language", text("language") ? t(text("language")) : null], ["Interpreter", row.interpreter_needed ? [t("Needed"), text("interpreter_note")].filter(Boolean).join(t(", ")) : null],
          ["Safe way to contact them", text("safe_contact")], ["Special needs", listed("care_needs")],
        ])}
      </Card>

      <Card title="Stay, detention and costs" action={change("stay", "Stay, detention and costs", stay)}>
        {facts([
          ["Last arrival in the country", [date("arrived_on"), text("arrival_place"), text("arrival_manner") ? t(text("arrival_manner")) : null].filter(Boolean).join(t(", "))],
          ["Permission to stay now", text("permission")], ["Permission ends on", date("permission_expires_on")], ["Detention", text("detained_at")], ["Bond or bail", text("release_status") ? t(text("release_status")) : null],
          ["Work permit asked for on", date("work_permit_filed_on")], ["Work permit ends on", date("work_permit_expires_on")], ["Who pays", [text("funding") ? t(text("funding")) : null, text("funding_ref")].filter(Boolean).join(t(", "))],
        ])}
      </Card>

      <Card title="Family" action={<FormSheet trigger="Add" icon={<Plus />} size="sm" title="Add a family member" action={addRelative.bind(null, matterId)} fields={[
        { name: "name", label: "Full name", maxLength: 120 }, { name: "relation", label: "Relation", type: "select", options: options(RELATIONS) }, { name: "born", label: "Date of birth", type: "date", optional: true },
        { name: "nationality", label: "Nationality", optional: true, maxLength: 80 }, { name: "lives_in", label: "Lives in", optional: true, maxLength: 120 }, { name: "included", label: "Part of this claim", type: "checkbox", optional: true },
      ]} />}>
        {family.data?.length ? (
          <ul className="divide-y divide-border">
            {family.data.map((one) => (
              <li key={one.id} className="flex items-start justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                <div className="min-w-0">
                  <p className="break-words font-medium">{one.full_name}{one.included ? <StatusPill tone="info" className="ms-2">{t("Part of this claim")}</StatusPill> : null}</p>
                  <p className="text-sm text-muted-foreground">{[t(one.relation), one.date_of_birth ? t.date(formatDate(one.date_of_birth)) : null, one.nationality, one.lives_in].filter(Boolean).join(t(", "))}</p>
                </div>
                <ActionButton action={deleteRelative.bind(null, matterId, one.id)} label="Delete" icon={<Trash2 />} variant="ghost" confirm={{ title: "Remove this family member?", description: "The details are deleted from this case.", button: "Remove" }} />
              </li>
            ))}
          </ul>
        ) : <p className="text-sm text-muted-foreground">{t("List husband, wife and children, also those abroad. Leaving them out can harm a later family reunion.")}</p>}
      </Card>
    </>
  );
}
