import Link from "@/components/i18n/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Inbox, MessageCircle, Phone } from "lucide-react";
import { z } from "zod";
import { deleteEnquiry, replyAsLawyer } from "@/app/[locale]/(app)/enquiries/actions";
import { Thread } from "@/components/enquiries/thread";
import { AppPageHero, AppPageShell } from "@/components/layout/app-page-shell";
import { Button } from "@/components/ui/button";
import type { SupabaseClient } from "@supabase/supabase-js";
import { NewImmigrationCase } from "@/components/immigration/new-case";
import { StatusPill } from "@/components/ui/status-pill";
import { ROUTES } from "@/lib/immigration/case-options";
import { PAKISTAN, countryName } from "@/lib/immigration/countries";
import { getFirmPlace } from "@/lib/server/firm-place";
import { formatDate } from "@/lib/time";
import { getMessages } from "@/lib/server/enquiries";
import { supabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getT } from "#i18n";
import { pageMetadata } from "@/lib/i18n/metadata";

export const generateMetadata = pageMetadata({ title: "Client Enquiry" });

export default async function EnquiryPage({ params }: { params: Promise<{ id: string }> }) {
  const t = await getT();
  const { id } = await params;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in");
  if (!z.uuid().safeParse(id).success) notFound();

  const { data: enquiry } = await (supabaseAdminClient as unknown as SupabaseClient)
    .from("listing_enquiries")
    .select("*")
    .eq("id", id)
    .eq("lawyer_id", user.id)
    .maybeSingle();
  if (!enquiry) notFound();

  const intake: [string, string | null][] = [
    ["What they need", enquiry.need ? t(enquiry.need) : null],
    ["Country of the case", enquiry.case_country ? t(countryName(enquiry.case_country)) : null],
    [enquiry.key_date_kind ?? "Most important date", enquiry.key_date ? t.date(formatDate(enquiry.key_date)) : null],
    ["Language", enquiry.language ? t(enquiry.language) : null],
    ["Safe way to contact them", enquiry.safe_contact ?? null],
  ];
  const firmPlace = await getFirmPlace();
  const isImmigration = Boolean(enquiry.case_country) || firmPlace.country !== PAKISTAN.code;
  const messages = await getMessages(id);
  await supabaseAdminClient.from("listing_enquiries").update({ lawyer_read_at: new Date().toISOString() }).eq("id", id);

  return (
    <AppPageShell>
      <AppPageHero
        icon={<Inbox />}
        title={enquiry.client_name}
        description={[enquiry.client_location, enquiry.client_email, enquiry.client_phone].filter(Boolean).join(", ")}
        actions={
          <>
            {enquiry.client_phone ? (<>
                <Button asChild variant="outline">
                  <a href={`tel:${enquiry.client_phone}`}><Phone className="h-4 w-4" />{" "}{t("Call")}</a>
                </Button>
                <Button asChild variant="outline">
                  <a href={`https://wa.me/${enquiry.client_phone.slice(1)}`} target="_blank" rel="noopener noreferrer">
                    <MessageCircle className="h-4 w-4" />{" "}{t("WhatsApp")}
                  </a>
                </Button>
              </>) : null}
            <Button asChild variant="outline">
              <Link href="/enquiries"><ArrowLeft className="h-4 w-4" />{" "}{t("All enquiries")}</Link>
            </Button>
          </>
        }
      />
      {isImmigration ? (<section className="space-y-3 rounded-xl border border-border bg-card p-4">
          {enquiry.detained ? <StatusPill tone="danger">{t("In detention")}</StatusPill> : null}
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            {intake.map(([label, value]) => (value ? <div key={label}><dt className="text-muted-foreground">{t(label)}</dt><dd className="break-words font-medium">{value}</dd></div> : null))}
          </dl>
          {enquiry.matter_id ? (<Button asChild variant="outline"><Link href={`/cases/${enquiry.matter_id}`}>{t("Open the case")}</Link></Button>) : (<NewImmigrationCase
              trigger="Open a case from this enquiry"
              enquiryId={id}
              clients={[]}
              start={{
                name: enquiry.client_name, email: enquiry.client_email ?? "", phone: enquiry.client_phone ?? "", country: enquiry.case_country ?? firmPlace.country, language: enquiry.language ?? "",
                route: enquiry.need === "Asylum appeal" ? "Asylum claim" : ROUTES.find((route) => route === enquiry.need), detained: enquiry.detained, safeContact: enquiry.safe_contact ?? "",
              }}
            />)}
        </section>) : null}
      <p className="text-sm text-muted-foreground">
        {enquiry.client_email ? t("We email the client when you reply. We have not confirmed who they are.") : t("This client gave only a phone number, so we cannot tell them about your reply. Call or WhatsApp them as well.")}
      </p>
      <Thread
        zone={firmPlace.zone}
        me="lawyer"
        otherName={enquiry.client_name}
        messages={messages}
        onSend={replyAsLawyer.bind(null, id)}
        onDelete={deleteEnquiry.bind(null, id)}
        afterDelete="/enquiries"
      />
    </AppPageShell>
  );
}
