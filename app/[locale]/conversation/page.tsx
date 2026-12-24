import { FindConversations } from "@/components/enquiries/find-conversations";
import { useT } from "#i18n";
import { pageMetadata } from "@/lib/i18n/metadata";

export const generateMetadata = pageMetadata({ title: "Your conversations" });

export default function ConversationsPage() {
  const t = useT();
  return (
    <main className="mx-auto max-w-xl px-4 py-10 sm:px-6 sm:py-14">
      <h1 className="text-3xl font-bold tracking-tight">{t("Your conversations")}</h1>
      <p className="mt-2 text-muted-foreground">
        {t("Enter the email address you used when you wrote to a lawyer. We will send you the links. If you gave only a phone number, use the address you saved, or call the lawyer.")}
      </p>
      <FindConversations />
    </main>
  );
}
