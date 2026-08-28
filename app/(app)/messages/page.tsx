import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { MessagesList } from "@/components/messages/messages-list";
import { MessageComposer } from "@/components/messages/message-composer";
import { MessageCircle } from "lucide-react";
import { AppPageHero, AppPageSection, AppPageShell } from "@/components/layout/app-page-shell";

export const metadata = {
  title: "Messages",
};

export default async function MessagesPage() {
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
      <AppPageHero
        icon={<MessageCircle className="h-5 w-5" />}
        title="Messages"
        description="Message team members and clients without leaving your dashboard."
      />

      <div className="grid gap-3 sm:gap-4 md:grid-cols-3">
        <div className="md:col-span-2">
          <AppPageSection>
            <div className="mb-3">
              <h2 className="text-base font-semibold text-foreground sm:text-lg">Inbox</h2>
              <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
                Team message history and group announcements.
              </p>
            </div>
            <div className="flex min-h-0 flex-col overflow-hidden">
              <MessagesList
                key={(messages || []).map((message) => `${message.id}:${message.is_read}`).join("|")}
                messages={messages || []}
                currentUserId={user.id}
                firmId={profile.firm_id}
              />
            </div>
          </AppPageSection>
        </div>

        <div className="md:col-span-1">
          <AppPageSection variant="muted">
            <div className="mb-3">
              <h2 className="text-base font-semibold text-foreground sm:text-lg">Compose</h2>
              <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
                Send to a team member, a client, or broadcast to your team.
              </p>
            </div>
            <MessageComposer
              teamMembers={teamMembers || []}
              clients={clients || []}
              currentUserId={user.id}
              firmId={profile.firm_id}
            />
          </AppPageSection>
        </div>
      </div>
    </AppPageShell>
  );
}
