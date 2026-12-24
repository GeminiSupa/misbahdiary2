import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { MessagesList } from "@/components/messages/messages-list";
import { MessageComposer } from "@/components/messages/message-composer";
import { MessageCircle } from "lucide-react";
import { AppPageHero, AppPageSection, AppPageShell } from "@/components/layout/app-page-shell";
import { getT } from "#i18n";
import { pageMetadata } from "@/lib/i18n/metadata";

export const generateMetadata = pageMetadata({
  title: "Messages",
});

export default async function MessagesPage() {
  const t = await getT();
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/sign-in");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("firm_id, role, full_name")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile?.firm_id) {
    redirect("/onboarding");
  }

  // Get team members for recipient selection
  const { data: teamMembers } = await supabase
    .from("profiles")
    .select("id, full_name, role")
    .eq("firm_id", profile.firm_id)
    .neq("role", "client")
    .neq("id", user.id)
    .order("full_name");

  const { data: clients } = await supabase
    .from("clients")
    .select("id, full_name")
    .eq("firm_id", profile.firm_id)
    .eq("portal_enabled", true)
    .order("full_name");

  // Get recent messages - messages where user is sender, recipient, or group messages
  const { data: messages } = await supabase
    .from("messages")
    .select(`
      id,
      sender_id,
      recipient_id,
      content,
      is_read,
      created_at,
      sender:profiles!messages_sender_id_fkey(id, full_name, role),
      recipient:profiles!messages_recipient_id_fkey(id, full_name, role)
    `)
    .eq("firm_id", profile.firm_id)
    .or(`sender_id.eq.${user.id},recipient_id.eq.${user.id},recipient_id.is.null`)
    .order("created_at", { ascending: false })
    .limit(100);

  return (
    <AppPageShell>
      <AppPageHero icon={<MessageCircle />} title={t("Messages")} />

      <div className="grid items-start gap-4 lg:grid-cols-3">
        <AppPageSection className="lg:order-2">
          <h2 className="mb-3 font-semibold">{t("New message")}</h2>
          <MessageComposer
            teamMembers={teamMembers || []}
            clients={clients || []}
            currentUserId={user.id}
            firmId={profile.firm_id}
          />
        </AppPageSection>

        <div className="min-w-0 lg:col-span-2">
          <MessagesList
            key={(messages || []).map((message) => `${message.id}:${message.is_read}`).join("|")}
            messages={messages || []}
            currentUserId={user.id}
            firmId={profile.firm_id}
          />
        </div>
      </div>
    </AppPageShell>
  );
}
