import { Metadata } from "next";
import Link from "@/components/i18n/link";
import { notFound, redirect } from "next/navigation";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { MatterTimeline } from "@/components/cases/matter-timeline";
import { MatterFinanceCard } from "@/components/cases/matter-finance-card";
import { MatterDocumentsCard } from "@/components/cases/matter-documents-card";
import { MatterTeamCard, type MatterTeamMember } from "@/components/cases/matter-team-card";
import { MatterOfficeCards } from "@/components/cases/matter-office-cards";
import { MatterTimeCard } from "@/components/time/matter-time-card";
import { EditMatterSheet } from "@/components/cases/edit-matter-sheet";
import { DeleteMatterButton } from "@/components/cases/delete-matter-button";
import { StatusPill, toneForStatus } from "@/components/ui/status-pill";
import { matterStatusOptions } from "@/lib/constants/cases";
import { getAiCapabilities } from "@/lib/ai/config";
import { ArrowLeft, CalendarDays } from "lucide-react";
import type { UpdateMatterFormValues } from "@/app/[locale]/(app)/cases/[id]/actions";
import { getPakistanDashboardDates } from "@/lib/dashboard/date-ranges";
import { splitCourtForForm } from "@/lib/court-name";
import { formatDate, formatDateTime } from "@/lib/time";
import { DeadlineCard } from "@/components/immigration/deadline-card";
import { ImmigrationCards } from "@/components/immigration/immigration-cards";
import { getPlaceOfFirm } from "@/lib/server/firm-place";
import { getT } from "#i18n";
import { pageMetadata } from "@/lib/i18n/metadata";

export const generateMetadata = pageMetadata({
  title: "Matter details",
});

type TimelineEntry = {
  id: string;
  date: string;
  details: string;
  stage?: string | null;
  courtName?: string | null;
  hearingDate?: string | null;
  updatedByName?: string | null;
};

type DocumentDisplay = {
  id: string;
  fileName: string;
  storagePath: string;
  createdAt: string;
  uploadedBy?: string | null;
};

type MatterDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function MatterDetailPage({ params }: MatterDetailPageProps) {
  const t = await getT();
  const { id } = await params;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/sign-in");
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("firm_id, role")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    console.error("Error fetching profile:", {
      message: profileError.message,
      details: profileError.details,
      hint: profileError.hint,
      code: profileError.code,
    });
  }

  if (!profile?.firm_id) {
    redirect("/onboarding");
  }

  const { data: firm } = await supabase.from("firms").select("owner_id").eq("id", profile.firm_id).maybeSingle();
  const canEditAllTime = profile.role === "principal_partner" || firm?.owner_id === user.id;

  // Fetch matter with client relationship
  const { data: matter, error: matterError } = await supabase
    .from("matters")
    .select(
      `
        id,
        serial_number,
        case_number,
        matter_status,
        matter_type,
        case_type,
        case_type_other,
        court_name,
        district,
        case_file_date,
        client_brief,
        assigned_attorneys,
        against_parties,
        evidence_provided,
        documents_provided,
        pending_documents,
        metadata,
        created_at,
        updated_at,
        client_id,
        client:clients (
          id,
          full_name,
          representation,
          representative_details
        )
      `,
    )
    .eq("id", id)
    .eq("firm_id", profile.firm_id)
    .maybeSingle();

  if (matterError) {
    console.error("Error fetching matter:", {
      message: matterError.message,
      details: matterError.details,
      hint: matterError.hint,
      code: matterError.code,
    });
  }

  if (!matter) {
    notFound();
  }

  const { zone } = await getPlaceOfFirm(profile.firm_id);

  // Fetch related data separately to avoid nested query issues
  const [financesResult, caseHistoriesResult, documentsResult, nextHearingResult, timeResult, runningResult, lastRateResult] = await Promise.all([
    supabase
      .from("finances")
      .select("fee_total, fee_paid, fee_pending, payment_history, updated_at")
      .eq("matter_id", matter.id)
      .maybeSingle(),
    supabase
      .from("case_histories")
      .select("id, date, details, stage, court_name, hearing_date, updated_by, created_at")
      .eq("matter_id", matter.id)
      .order("date", { ascending: false }),
    supabase
      .from("documents")
      .select("id, file_name, storage_path, uploaded_by, created_at")
      .eq("matter_id", matter.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("hearings")
      .select("*")
      .eq("matter_id", matter.id)
      .in("status", ["scheduled", "adjourned"])
      .gte("scheduled_at", getPakistanDashboardDates(new Date(), zone).startOfDay.toISOString())
      .order("scheduled_at", { ascending: true })
      .limit(1),
    supabase
      .from("time_entries")
      .select("id, user_id, started_at, duration_minutes, description, billable, billing_rate, amount, invoice_id")
      .eq("matter_id", matter.id)
      .not("ended_at", "is", null)
      .order("started_at", { ascending: false }),
    supabase
      .from("time_entries")
      .select("id, started_at, matter_id")
      .eq("user_id", user.id)
      .is("ended_at", null)
      .order("started_at", { ascending: false })
      .limit(1),
    supabase
      .from("time_entries")
      .select("billing_rate")
      .eq("user_id", user.id)
      .not("billing_rate", "is", null)
      .order("created_at", { ascending: false })
      .limit(1),
  ]);
  const nextHearing = nextHearingResult.data?.[0] ?? null;

  if (financesResult.error) {
    console.error("Error fetching finances:", {
      message: financesResult.error.message,
      details: financesResult.error.details,
      hint: financesResult.error.hint,
      code: financesResult.error.code,
    });
  }

  if (caseHistoriesResult.error) {
    console.error("Error fetching case histories:", {
      message: caseHistoriesResult.error.message,
      details: caseHistoriesResult.error.details,
      hint: caseHistoriesResult.error.hint,
      code: caseHistoriesResult.error.code,
    });
  }

  if (documentsResult.error) {
    console.error("Error fetching documents:", {
      message: documentsResult.error.message,
      details: documentsResult.error.details,
      hint: documentsResult.error.hint,
      code: documentsResult.error.code,
    });
  }

  const assignedAttorneys = Array.isArray(matter.assigned_attorneys)
    ? matter.assigned_attorneys.filter((value): value is string => typeof value === "string" && value.length > 0)
    : [];

  const profileIds = new Set<string>();
  assignedAttorneys.forEach((id) => profileIds.add(id));
  caseHistoriesResult.data?.forEach((entry) => {
    if (entry.updated_by) {
      profileIds.add(entry.updated_by);
    }
  });
  timeResult.data?.forEach((entry) => profileIds.add(entry.user_id));
  documentsResult.data?.forEach((doc) => {
    if (doc.uploaded_by) {
      profileIds.add(doc.uploaded_by);
    }
  });

  let relatedProfiles: { data: any[] | null; error: any } = { data: null, error: null };

  if (profileIds.size > 0) {
    const result = await supabase
      .from("profiles")
      .select("id, full_name, role")
      .in("id", Array.from(profileIds));

    relatedProfiles = result;

    // Silently ignore errors - Supabase may return error objects even for successful queries
    // If there's no data and we need debugging, enable the debug log below
    if (result.error && !result.data && process.env.NODE_ENV === 'development') {
      // Debug logging only in development to inspect error objects
      const errorObj = result.error as any;
      const errorKeys = Object.keys(errorObj || {});
      if (errorKeys.length > 0) {
        const hasMeaningfulError = errorKeys.some(key => {
          const val = errorObj[key];
          return val !== null && val !== undefined && val !== '' && String(val).trim().length > 0;
        });
        if (hasMeaningfulError) {
          // Only log in development if there's a meaningful error
          console.debug("Debug: Related profiles fetch error:", errorObj);
        }
      }
    }
  }

  const profileMap = new Map<string, any>();
  relatedProfiles.data?.forEach((row: any) => {
    profileMap.set(row.id, row);
  });

  let staffRows: { data: any[] | null; error: any } = { data: null, error: null };

  if (assignedAttorneys.length > 0) {
    const result = await supabase
      .from("staff")
      .select("user_id, role, assigned_courts, assigned_districts")
      .in("user_id", assignedAttorneys);

    staffRows = result;

    // Only log if there's a real error: error exists, no data returned, AND error has meaningful content
    if (result.error && !result.data) {
      const errorObj = result.error as any;
      // Only log if error has actual meaningful properties with non-empty values
      const hasMessage = errorObj?.message && typeof errorObj.message === "string" && errorObj.message.trim().length > 0;
      const hasCode = errorObj?.code && typeof errorObj.code === "string" && errorObj.code.trim().length > 0;
      const hasDetails = errorObj?.details && typeof errorObj.details === "string" && errorObj.details.trim().length > 0;
      const hasHint = errorObj?.hint && typeof errorObj.hint === "string" && errorObj.hint.trim().length > 0;

      if (hasMessage || hasCode || hasDetails || hasHint) {
        console.error("Error fetching staff:", {
          message: errorObj.message ?? "Unknown error",
          details: errorObj.details ?? null,
          hint: errorObj.hint ?? null,
          code: errorObj.code ?? null,
        });
      }
    }
  }

  const staffMap = new Map<string, any>();
  staffRows.data?.forEach((row: any) => {
    staffMap.set(row.user_id, row);
  });

  const finance = financesResult.data;

  const timelineEntries: TimelineEntry[] = (caseHistoriesResult.data ?? []).map((entry) => ({
    id: entry.id,
    date: entry.date,
    details: entry.details,
    stage: entry.stage ?? null,
    courtName: entry.court_name ?? null,
    hearingDate: entry.hearing_date ?? null,
    updatedByName: entry.updated_by ? profileMap.get(entry.updated_by)?.full_name ?? null : null,
  }));

  const documents: DocumentDisplay[] = (documentsResult.data ?? []).map((doc) => ({
    id: doc.id,
    fileName: doc.file_name,
    storagePath: doc.storage_path,
    createdAt: doc.created_at,
    uploadedBy: doc.uploaded_by ? profileMap.get(doc.uploaded_by)?.full_name ?? null : null,
  }));

  const teamMembers: MatterTeamMember[] = assignedAttorneys.map((id) => {
    const profileRow = profileMap.get(id);
    const staffRow = staffMap.get(id);
    return {
      id,
      name: profileRow?.full_name ?? "Unnamed teammate",
      firmRole: profileRow?.role ?? null,
      assignmentRole: staffRow?.role ?? null,
      courts: staffRow?.assigned_courts ?? [],
    };
  });

  if (timeResult.error) console.error("Error fetching time:", timeResult.error.message);
  const runningRow = runningResult.data?.[0];
  const running = runningRow ? { id: runningRow.id, startedAt: runningRow.started_at, matterId: runningRow.matter_id } : null;
  const lastRate = lastRateResult.data?.[0]?.billing_rate;
  const timeEntries = (timeResult.data ?? []).map((entry) => ({
    ...entry,
    workerName: profileMap.get(entry.user_id)?.full_name ?? null,
    canEdit: canEditAllTime || entry.user_id === user.id,
  }));

  const matterSummary = {
    serial: matter.serial_number ?? "N/A",
    caseNumber: matter.case_number ?? null,
    status: matter.matter_status ?? null,
    matterType: matter.matter_type ?? null,
    caseType: matter.case_type === "other" && (matter as any).case_type_other ? (matter as any).case_type_other : matter.case_type ?? null,
    courtName: matter.court_name ?? null,
    district: matter.district ?? null,
    caseFileDate: matter.case_file_date ? formatDate(matter.case_file_date) : null,
    clientBrief: matter.client_brief ?? null,
  };

  const clientData = Array.isArray(matter.client) ? matter.client[0] : matter.client;
  const clientSummary = {
    id: matter.client_id,
    name: (clientData as any)?.full_name ?? "No client",
    representation: (clientData as any)?.representation ?? null,
    representativeDetails: (clientData as any)?.representative_details ?? null,
  };

  // Fetch clients and ALL team members for edit form (excluding clients from assignment)
  const { data: allClients } = await supabase
    .from("clients")
    .select("id, full_name")
    .eq("firm_id", profile.firm_id)
    .order("full_name");

  // Fetch ALL team members for case assignment (excluding clients)
  // Note: email is not in profiles table, it's in auth.users
  const { data: allTeamMembers } = await supabase
    .from("profiles")
    .select("id, full_name")
    .eq("firm_id", profile.firm_id)
    .neq("role", "client") // Exclude clients from assignment
    .order("full_name");

  const clientOptions =
    allClients?.map((c) => ({
      id: c.id,
      label: c.full_name ?? "Unnamed client",
    })) ?? [];

  // Include all team members for assignment
  // Type assertion needed due to TypeScript type inference issues
  const teamMembersData = (allTeamMembers as Array<{ id: string; full_name?: string | null }> | null) ?? [];
  const staffOptions =
    teamMembersData.map((member) => ({
      id: member.id,
      label: member.full_name ?? "Unnamed teammate",
    }));

  // Convert matter to form values
  const againstPartiesData = matter.against_parties as any;
  const courtSplit = splitCourtForForm(matter.court_name ?? "");
  const matterFormValues: UpdateMatterFormValues = {
    id: matter.id,
    clientId: matter.client_id,
    matterType: matter.matter_type as any,
    matterStatus: matter.matter_status as any,
    caseNumber: matter.case_number ?? "",
    caseFileDate: matter.case_file_date?.slice(0, 10) ?? "",
    caseType: (matter.case_type as any) ?? "",
    caseTypeOther: ((matter as any).case_type_other as string) ?? "",
    courtName: courtSplit.courtName,
    courtNameOther: courtSplit.courtNameOther,
    district: matter.district ?? "",
    clientBrief: matter.client_brief ?? "",
    againstParties: againstPartiesData?.details ?? "",
    againstPartiesType: (againstPartiesData?.type as any) ?? "individual",
    evidenceProvided: Array.isArray(matter.evidence_provided) ? matter.evidence_provided.join("\n") : "",
    documentsProvided: Array.isArray(matter.documents_provided) ? matter.documents_provided.join("\n") : "",
    pendingDocuments: Array.isArray(matter.pending_documents) ? matter.pending_documents.join("\n") : "",
    assignedAttorneys: Array.isArray(matter.assigned_attorneys) ? matter.assigned_attorneys : [],
  };

  const facts = [
    { label: "Court", value: matterSummary.courtName },
    { label: "District", value: matterSummary.district },
    { label: "Case number", value: matterSummary.caseNumber },
    { label: "Filed", value: matterSummary.caseFileDate },
    { label: "Type", value: [t(matterSummary.caseType), t(matterSummary.matterType)].filter(Boolean).join(" ") || null },
    { label: "Other party", value: matterFormValues.againstParties || null },
    { label: "Papers still needed", value: matterFormValues.pendingDocuments || null },
  ].filter((fact) => fact.value);

  const ai = getAiCapabilities();
  const aiReady = ai.openai || ai.groq;

  return (
    <div className="space-y-4 lg:space-y-5">
      <Link
        href="/cases"
        className="-ms-1 inline-flex min-h-11 items-center gap-1.5 pe-3 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        {t("Matters")}
      </Link>

      <section className="sap-card">
        <div className="sap-card-body md:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <p className="text-sm text-muted-foreground">{matterSummary.serial}</p>
              <h1 className="break-words text-xl font-bold tracking-tight sm:text-2xl">{clientSummary.name}</h1>
              {matterSummary.status ? (<StatusPill tone={toneForStatus(matterSummary.status)} className="mt-2">
                  {t(matterStatusOptions.find((option) => option.value === matterSummary.status)?.label) ?? t(matterSummary.status)}
                </StatusPill>) : null}
            </div>
            <div className="flex shrink-0 gap-2">
              <EditMatterSheet
                key={matter.updated_at}
                matter={matterFormValues}
                clients={clientOptions}
                staff={staffOptions}
                aiReady={aiReady}
              />
              <DeleteMatterButton matterId={matter.id} matterSerial={matterSummary.serial} />
            </div>
          </div>

          {nextHearing ? (<Link
              href={`/calendar?hearing=${nextHearing.id}`}
              className="flex items-center gap-3 rounded-lg bg-brand-soft px-3.5 py-3 hover:opacity-90"
            >
              <CalendarDays className="h-5 w-5 shrink-0 text-brand-text" aria-hidden />
              <span className="min-w-0">
                <span className="block text-sm text-brand-text">{t((nextHearing as { kind?: string | null }).kind) ?? t("Next hearing")}</span>
                <span className="block font-semibold">{t.date(formatDateTime(nextHearing.scheduled_at, zone))}</span>
              </span>
            </Link>) : null}

          <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-4">
            {facts.map((fact) => (
              <div key={fact.label} className="min-w-0">
                <dt className="text-sm text-muted-foreground">{t(fact.label)}</dt>
                <dd className="whitespace-pre-line break-words font-medium first-letter:uppercase">{fact.value}</dd>
              </div>
            ))}
          </dl>

          {matterSummary.clientBrief ? (<div className="border-t border-border pt-4">
              <h2 className="text-sm text-muted-foreground">{t("Brief")}</h2>
              <p className="mt-1 max-w-prose whitespace-pre-line break-words leading-relaxed">
                {matterSummary.clientBrief}
              </p>
            </div>) : null}
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-5">
        <div className="space-y-4 lg:space-y-5">
          <DeadlineCard matterId={matter.id} />
          <ImmigrationCards matterId={matter.id} />
          <MatterTimeline entries={timelineEntries} matterId={matter.id} />
          <MatterDocumentsCard matterId={matter.id} documents={documents} aiReady={aiReady} />
          <MatterOfficeCards matterId={matter.id} />
        </div>
        <div className="space-y-4 lg:space-y-5">
          <MatterFinanceCard finance={finance} matterId={matter.id} />
          <MatterTimeCard matterId={matter.id} running={running} entries={timeEntries} defaultRate={lastRate == null ? null : Number(lastRate)} />
          <MatterTeamCard members={teamMembers} client={clientSummary} />
        </div>
      </div>
    </div>
  );
}
