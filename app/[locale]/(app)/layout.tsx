import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AppShell } from "@/components/layout/app-shell";
import { LanguageSync } from "@/components/i18n/language-sync";
import { getLinkedPortalClientId } from "@/lib/supabase/portal-link";
import { NotTeamScreen } from "@/components/layout/not-team-screen";
import { PausedScreen } from "@/components/layout/paused-screen";
import { isAndroidApp } from "@/lib/app-mode";
import { FEATURES, FEATURE_KEYS } from "@/lib/constants/plans";
import { FirmPlaceProvider } from "@/lib/firm-place";
import { getFirmAccess } from "@/lib/server/firm-access";
import { getFirmPlace } from "@/lib/server/firm-place";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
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
    .select("firm_id, role, is_super_admin, language_preference")
    .eq("id", user.id)
    .maybeSingle();

  const isSuperAdmin = (profile as { is_super_admin?: boolean } | null)?.is_super_admin === true;

  // Super admins skip onboarding (can access app without a firm)
  if (!profile?.firm_id && !isSuperAdmin) {
    // Client-portal users belong in their portal, not in firm onboarding.
    if (await getLinkedPortalClientId(supabase)) {
      redirect("/client/dashboard");
    }
    redirect("/onboarding");
  }

  const firmId = profile?.firm_id;
  const { data: firm } = firmId
    ? await supabase.from("firms").select("name, owner_id").eq("id", firmId).maybeSingle()
    : { data: null };

  if (firmId && profile?.role === "client" && firm?.owner_id !== user.id && !isSuperAdmin) return <NotTeamScreen />;

  const notificationsResult = firmId
    ? await supabase
        .from("notifications")
        .select("id, title, message, link, created_at, read_at, user_id")
        .eq("firm_id", firmId)
        .or(`user_id.is.null,user_id.eq.${user.id}`)
        .order("created_at", { ascending: false })
        .limit(20)
    : { data: null };

  const { data: timers } = firmId
    ? await supabase
        .from("time_entries")
        .select("id, started_at, matter_id")
        .eq("user_id", user.id)
        .is("ended_at", null)
        .order("started_at", { ascending: false })
        .limit(1)
    : { data: null };
  const timer = timers?.[0] ? { id: timers[0].id, startedAt: timers[0].started_at, matterId: timers[0].matter_id } : null;

  const notifications = notificationsResult.data ?? [];
  const notificationSummaries = notifications.map((notification) => ({
    id: notification.id,
    title: notification.title,
    message: notification.message,
    link: notification.link,
    createdAt: notification.created_at,
    readAt: notification.read_at,
  }));

  const access = firmId ? await getFirmAccess(firmId) : null;
  if (access?.paused && !isSuperAdmin) return <PausedScreen firmName={firm?.name ?? ""} />;
  const hidden: string[] = FEATURE_KEYS.filter((key) => access?.featuresOff.includes(key)).flatMap((key) => FEATURES[key].href ?? []);

  const place = await getFirmPlace();
  // Pakistani salary tax, EOBI and account heads. Of no use to a firm elsewhere.
  if (place.country !== "PK") hidden.push("/payroll", "/accounts", "/zakat-calculator");
  // Firms in Pakistan can still open it from a case.
  else hidden.push("/immigration");

  // The app is for clients and lawyers. The platform is run from the website.
  const showAdmin = isSuperAdmin && !isAndroidApp((await headers()).get("user-agent"));

  return (
    <FirmPlaceProvider value={{ country: place.country, currency: place.currency, zone: place.zone }}>
    <AppShell firmName={firm?.name} isSuperAdmin={showAdmin} notifications={notificationSummaries} timer={timer} hidden={hidden}>
      <LanguageSync saved={profile?.language_preference ?? null} />
      {children}
    </AppShell>
    </FirmPlaceProvider>
  );
}
