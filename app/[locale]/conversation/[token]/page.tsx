import Link from "@/components/i18n/link";
import { notFound } from "next/navigation";
import { deleteAsClient, replyAsClient } from "@/app/[locale]/conversation/actions";
import { Thread } from "@/components/enquiries/thread";
import { PAKISTAN } from "@/lib/immigration/countries";
import { getPlaceOfPerson } from "@/lib/server/firm-place";
import { getEnquiryByToken, getMessages } from "@/lib/server/enquiries";
import { getT } from "#i18n";
import { pageMetadata } from "@/lib/i18n/metadata";

export const generateMetadata = pageMetadata({ title: "Conversation" });

export default async function ConversationPage({ params }: { params: Promise<{ token: string }> }) {
  const t = await getT();
  const { token } = await params;
  const enquiry = await getEnquiryByToken(token);
  if (!enquiry) notFound();
  const [messages, place] = await Promise.all([getMessages(enquiry.id), getPlaceOfPerson(enquiry.lawyer_id)]);
  const abroad = place.country !== PAKISTAN.code;

  return (
    <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{enquiry.lawyer_name}</h1>
      <p className="mb-6 mt-2 rounded-lg bg-brand-soft p-3 text-sm">
        {abroad
          ? t("This page is private to you. Save its address to come back, and do not share it. Times are local to the lawyer.")
          : t("This page is private to you. Save its address to come back, and do not share it. Times are in Pakistan time.")}
      </p>
      <Thread
        me="client"
        zone={place.zone}
        otherName={enquiry.lawyer_name}
        messages={messages}
        onSend={replyAsClient.bind(null, token)}
        onDelete={deleteAsClient.bind(null, token)}
        afterDelete={abroad ? "/immigration-lawyers" : "/lawyers"}
      />
      <p className="mt-8 text-sm text-muted-foreground">
        {t.rich("Agree the fee in writing before you pay. If something is wrong, <0>tell us</0>.", [(children) => <Link href="/contact" className="text-primary underline">{children}</Link>])}
      </p>
    </main>
  );
}
