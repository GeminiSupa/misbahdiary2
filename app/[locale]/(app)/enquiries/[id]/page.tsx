import Link from "@/components/i18n/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Inbox, MessageCircle, Phone } from "lucide-react";
import { z } from "zod";
import { deleteEnquiry, replyAsLawyer } from "@/app/[locale]/(app)/enquiries/actions";
import { Thread } from "@/components/enquiries/thread";
import { AppPageHero, AppPageShell } from "@/components/layout/app-page-shell";
import { Button } from "@/components/ui/button";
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

  const { data: enquiry } = await supabaseAdminClient
    .from("listing_enquiries")
    .select("id, client_name, client_email, client_phone, client_location")
    .eq("id", id)
    .eq("lawyer_id", user.id)
    .maybeSingle();
  if (!enquiry) notFound();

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
      <p className="text-sm text-muted-foreground">
        {enquiry.client_email ? t("We email the client when you reply. We have not confirmed who they are.") : t("This client gave only a phone number, so we cannot tell them about your reply. Call or WhatsApp them as well.")}
      </p>
      <Thread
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
