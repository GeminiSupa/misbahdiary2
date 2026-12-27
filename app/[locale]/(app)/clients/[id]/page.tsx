import { notFound, redirect } from "next/navigation";
import { Metadata } from "next";
import Link from "@/components/i18n/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { canSetClientPortalCredentials } from "@/lib/server/access-control";
import { AppPageSection, AppPageShell } from "@/components/layout/app-page-shell";
import { StatusPill, toneForStatus } from "@/components/ui/status-pill";
import { Button } from "@/components/ui/button";
import { matterStatusOptions } from "@/lib/constants/cases";
import { ClientDocumentsCard, type ClientDocument } from "@/components/clients/client-documents-card";
import { ClientPortalMessagesLawyerCard } from "@/components/clients/client-portal-messages-lawyer-card";
import { EditClientSheet } from "@/components/clients/edit-client-sheet";
import { ClientPortalAccessSheet } from "@/components/clients/client-portal-access-sheet";
import { DeleteClientButton } from "@/components/clients/delete-client-button";
import { ChevronLeft, Download, Mail, Phone } from "lucide-react";
import type { ClientFormValues } from "@/app/[locale]/(app)/clients/actions";
import { getT, useT } from "#i18n";
import { pageMetadata } from "@/lib/i18n/metadata";
import { getFirmAccess } from "@/lib/server/firm-access";

type ClientDetailPageProps = {
  params: Promise<{ id: string }>;
};

export const generateMetadata = pageMetadata({
  title: "Client details",
});

export default async function ClientDetailPage({ params }: ClientDetailPageProps) {
  const t = await getT();
  const { id } = await params;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/sign-in");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("firm_id")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile?.firm_id) {
    redirect("/onboarding");
  }

  const canSetPortalPassword = await canSetClientPortalCredentials(user.id, profile.firm_id, id);

  const { data: portalLawyers } = await supabase
    .from("profiles")
    .select("id, full_name, role")
    .eq("firm_id", profile.firm_id)
    .neq("role", "client")
    .order("full_name");

  // Fetch client data
  const { data: client, error: clientError } = await supabase
    .from("clients")
    .select(
      "id, type, name, full_name, father_name, representation, representative_details, organization_name, email, phone, address, city, province, country, cnic, notes, portal_enabled, auth_user_id",
    )
    .eq("firm_id", profile.firm_id)
    .eq("id", id)
    .maybeSingle();

  if (clientError) {
    console.error("Error fetching client:", {
      message: clientError.message,
      details: clientError.details,
      hint: clientError.hint,
      code: clientError.code,
    });
    notFound();
  }

  if (!client) {
    notFound();
  }

  // Type assertion needed due to TypeScript type inference issues
  const clientData = client as unknown as { id: string; [key: string]: unknown };

  // Fetch related matters separately to avoid nested query issues
  const { data: matters, error: mattersError } = await supabase
    .from("matters")
    .select("id, serial_number, matter_status, matter_type, case_number, court_name, district")
    .eq("firm_id", profile.firm_id)
    .eq("client_id", clientData.id)
    .order("created_at", { ascending: false });

  if (mattersError) {
    console.error("Error fetching matters:", {
      message: mattersError.message,
      details: mattersError.details,
      hint: mattersError.hint,
      code: mattersError.code,
    });
    // Don't fail the page if matters can't be fetched, just log the error
  }

  const { data: documents } = await supabase
    .from("documents")
    .select("id, file_name, storage_path, uploaded_by, created_at, metadata")
    .eq("firm_id", profile.firm_id)
    .eq("metadata->>clientId", clientData.id)
    .order("created_at", { ascending: false });

  const clientDocuments: ClientDocument[] =
    documents
      ?.filter((doc) => {
        const meta = (doc.metadata as any) ?? {};
        return meta.kind === "client_document" && meta.clientId === clientData.id;
      })
      .map((doc) => ({
        id: doc.id,
        fileName: doc.file_name,
        storagePath: doc.storage_path,
        createdAt: doc.created_at,
        uploadedBy: doc.uploaded_by,
      })) ?? [];

  const statusLabel = new Map(matterStatusOptions.map((option) => [option.value, option.label]));
  const representativeDetails = clientData.representative_details as
    | { to_whom?: string | null; capacity?: string | null }
    | null
    | undefined;

  // Convert client data to form values
  const clientFormValues: ClientFormValues = {
    id: clientData.id,
    type: clientData.type as "individual" | "organization",
    fullName: (clientData.full_name as string | null | undefined) ?? (clientData.name as string | null | undefined) ?? "",
    fatherName: (clientData.father_name as string | null | undefined) ?? "",
    organizationName: (clientData.organization_name as string | null | undefined) ?? "",
    email: (clientData.email as string | null | undefined) ?? "",
    phone: (clientData.phone as string | null | undefined) ?? "",
    cnic: (clientData.cnic as string | null | undefined) ?? "",
    address: (clientData.address as string | null | undefined) ?? "",
    city: (clientData.city as string | null | undefined) ?? "",
    province: (clientData.province as string | null | undefined) ?? "",
    country: (clientData.country as string | null | undefined) ?? "Pakistan",
    notes: (clientData.notes as string | null | undefined) ?? "",
    representation: clientData.representation as "self" | "representative",
    representativeToWhom: representativeDetails?.to_whom ?? "",
    representativeCapacity: representativeDetails?.capacity as any ?? "",
  };

  const clientName = clientFormValues.fullName || "Unnamed client";
  const phone = clientFormValues.phone;
  const email = clientFormValues.email;
  const portalOn = Boolean(clientData.portal_enabled);
  const portalClosed = (await getFirmAccess(profile.firm_id)).featuresOff.includes("portal");
  const place = [clientFormValues.city, clientFormValues.province, t(clientFormValues.country)].filter(Boolean).join(", ");

  return (
    <AppPageShell>
      <div>
        <Link href="/clients" className="-ms-1 inline-flex min-h-11 items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground">
          <ChevronLeft className="h-4 w-4" aria-hidden />
          {t("Clients")}
        </Link>
        <h1 className="break-words text-xl font-bold tracking-tight sm:text-2xl">{clientName}</h1>
        <p className="text-sm text-muted-foreground">
          {[clientFormValues.organizationName, clientData.type === "organization" ? t("Organization") : t("Individual")]
            .filter(Boolean)
            .join(" · ")}
        </p>
      </div>

      {phone || email ? (<div className="flex gap-2 sm:max-w-sm">
          {phone ? (<Button asChild className="flex-1">
              <a href={`tel:${phone.replace(/[^+\d]/g, "")}`}>
                <Phone className="h-4 w-4" />
                {t("Call")}
              </a>
            </Button>) : null}
          {email ? (<Button asChild variant="outline" className="flex-1">
              <a href={`mailto:${email}`}>
                <Mail className="h-4 w-4" />
                {t("Email")}
              </a>
            </Button>) : null}
        </div>) : null}

      <AppPageSection>
        <h2 className="font-semibold">{t("Details")}</h2>
        <dl className="mt-3 grid gap-x-6 gap-y-3 sm:grid-cols-2">
          <DetailItem label={t("Phone")} value={phone} />
          <DetailItem label={t("Email")} value={email} />
          <DetailItem label={t("Father / guardian")} value={clientFormValues.fatherName} />
          <DetailItem label={t("CNIC")} value={clientFormValues.cnic} />
          {clientData.representation === "representative" ? (<DetailItem
              label={t("Represents")}
              value={[representativeDetails?.to_whom, representativeDetails?.capacity].filter(Boolean).join(", ")}
            />) : null}
          <DetailItem label={t("City")} value={place} />
          <DetailItem label={t("Address")} value={clientFormValues.address} fullWidth />
          <DetailItem label={t("Notes")} value={clientFormValues.notes} fullWidth />
          <DetailItem label={t("Client portal")} value={portalOn ? t("On") : t("Off")} />
        </dl>
        <div className="mt-4 grid grid-cols-2 gap-2 border-t border-border pt-4 sm:flex sm:flex-wrap">
          <EditClientSheet
            client={clientFormValues}
            portalEnabled={portalOn}
            canSetPortalPassword={canSetPortalPassword}
          />
          <Button asChild size="sm" variant="outline">
            <a href={`/api/clients/${clientData.id}/pdf`} download>
              <Download className="h-4 w-4" />
              {t("PDF")}
            </a>
          </Button>
          {!portalOn && !portalClosed ? (<ClientPortalAccessSheet
              clientId={clientData.id}
              clientEmail={email}
              canSetPortalPassword={canSetPortalPassword}
            />) : null}
          <DeleteClientButton clientId={clientData.id} clientName={clientName} size="sm" />
        </div>
      </AppPageSection>

      <AppPageSection>
        <h2 className="font-semibold">{t("Matters")}</h2>
        {matters && matters.length > 0 ? (<ul className="-mx-4 mt-2 divide-y divide-border sm:-mx-5">
            {matters.map((matter) => (
              <li key={matter.id}>
                <Link href={`/cases/${matter.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-muted sm:px-5">
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">
                      {[matter.serial_number, matter.case_number].filter(Boolean).join(" · ")}
                    </span>
                    <span className="block truncate text-sm text-muted-foreground">
                      {t(matter.court_name) ?? t("Court not set")}
                    </span>
                  </span>
                  <StatusPill tone={toneForStatus(matter.matter_status)}>
                    {t(statusLabel.get(matter.matter_status)) ?? t.msg(matter.matter_status)}
                  </StatusPill>
                </Link>
              </li>
            ))}
          </ul>) : (<p className="mt-2 text-sm text-muted-foreground">
            {t.rich("No matters yet. <0>Add one from Matters</0>.", [(children) => <Link href="/cases" className="font-medium text-primary underline">{children}</Link>])}
          </p>)}
      </AppPageSection>

      <ClientDocumentsCard clientId={clientData.id} documents={clientDocuments} />

      {Boolean(clientData.portal_enabled) ? (<ClientPortalMessagesLawyerCard
          clientId={clientData.id}
          lawyers={portalLawyers ?? []}
          currentUserId={user.id}
          clientAuthUserId={(clientData.auth_user_id as string | null | undefined) ?? null}
        />) : null}
    </AppPageShell>
  );
}

function DetailItem({
  label,
  value,
  fullWidth = false,
}: {
  label: string;
  value: string | null | undefined;
  fullWidth?: boolean;
}) {
  const t = useT();
  if (!value) return null;
  return (
    <div className={fullWidth ? "min-w-0 sm:col-span-2" : "min-w-0"}>
      <dt className="text-sm text-muted-foreground">{t(label)}</dt>
      <dd className="whitespace-pre-line break-words font-medium">{value}</dd>
    </div>
  );
}
