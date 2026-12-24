import type { Metadata } from "next";
import { FindConversations } from "@/components/enquiries/find-conversations";

export const metadata: Metadata = { title: "Your conversations" };

export default function ConversationsPage() {
  return (
    <main className="mx-auto max-w-xl px-4 py-10 sm:px-6 sm:py-14">
      <h1 className="text-3xl font-bold tracking-tight">Your conversations</h1>
      <p className="mt-2 text-muted-foreground">
        Enter the email address you used when you wrote to a lawyer. We will send you the links. If you gave only a phone
        number, use the address you saved, or call the lawyer.
      </p>
      <FindConversations />
    </main>
  );
}
