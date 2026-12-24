import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronRight, Inbox } from "lucide-react";
import { AppPageHero, AppPageShell } from "@/components/layout/app-page-shell";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusPill } from "@/components/ui/status-pill";
import { supabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { formatDateTime } from "@/lib/time";

export const metadata: Metadata = { title: "Client Enquiries" };

export default async function EnquiriesPage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in");

  const { data, error } = await supabaseAdminClient
    .from("listing_enquiries")
    .select("id, client_name, client_location, last_message_at, lawyer_read_at")
    .eq("lawyer_id", user.id)
    .order("last_message_at", { ascending: false })
    .limit(200);
  if (error) console.error("[Could not load enquiries]", error.message);

  return (
    <AppPageShell>
      <AppPageHero icon={<Inbox />} title="Client enquiries" description="Messages from people who found your public listing. Only you can see them." />
      {error ? (
        <EmptyState icon={<Inbox />} title="Enquiries could not be loaded" description="Please try again later." />
      ) : data.length === 0 ? (
        <EmptyState
          icon={<Inbox />}
          title="No enquiries yet"
          description="They arrive here when someone writes to you from your public listing."
          action={
            <Button asChild variant="outline">
              <Link href="/my-listing">Open my listing</Link>
            </Button>
          }
        />
      ) : (
        <ul className="divide-y divide-border rounded-xl border border-border bg-card">
          {data.map((enquiry) => (
            <li key={enquiry.id}>
              <Link href={`/enquiries/${enquiry.id}`} className="flex min-h-16 items-center gap-3 p-4 hover:bg-muted/50">
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2 font-semibold">
                    {enquiry.client_name}
                    {!enquiry.lawyer_read_at || enquiry.lawyer_read_at < enquiry.last_message_at ? <StatusPill tone="brand">New</StatusPill> : null}
                  </span>
                  <span className="block text-sm text-muted-foreground">
                    {[enquiry.client_location, formatDateTime(enquiry.last_message_at)].filter(Boolean).join(", ")}
                  </span>
                </span>
                <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </AppPageShell>
  );
}
