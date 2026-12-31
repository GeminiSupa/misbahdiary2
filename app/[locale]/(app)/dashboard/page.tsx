import Link from "@/components/i18n/link";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { AppPageHero, AppPageShell } from "@/components/layout/app-page-shell";
import { buildMonthlySeries } from "@/lib/dashboard/metrics";
import { getPakistanDashboardDates } from "@/lib/dashboard/date-ranges";
import { getDashboardPreferences } from "@/app/[locale]/(app)/dashboard/actions";
import { CustomizableDashboard } from "@/components/dashboard/customizable-dashboard";
import type { DashboardWidget } from "@/lib/types/dashboard";
import { LayoutDashboard } from "lucide-react";
import { invoiceDisplayStatus } from "@/lib/constants/invoices";
import { formatDay, zoneDate } from "@/lib/time";
import { canBeListed } from "@/lib/server/lawyer-listings";
import { getLinkedPortalClientId } from "@/lib/supabase/portal-link";
import { getPlaceOfFirm } from "@/lib/server/firm-place";
import { getT } from "#i18n";
import { pageMetadata } from "@/lib/i18n/metadata";
import { getFirmAccess } from "@/lib/server/firm-access";

type KpiRow = {
  label: string;
  value: string | number;
  hint: string;
  href?: string;
};

export const generateMetadata = pageMetadata({ title: "Dashboard" });

export default async function DashboardPage() {
  const t = await getT();
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return redirect("/sign-in");
  }

  const portalOnlyClient = await getLinkedPortalClientId(supabase);

  if (portalOnlyClient) {
    return redirect("/client/dashboard");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("firm_id, full_name, role, is_super_admin")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile?.firm_id) {
    return redirect("/onboarding");
  }

  const displayName = profile.full_name || user.email?.split("@")[0] || "User";

  // Import access control utilities
  const { canUserSeeAllCases } = await import("@/lib/server/access-control");
  const canSeeAll = await canUserSeeAllCases(user.id, profile.firm_id);

  const place = await getPlaceOfFirm(profile.firm_id);
  const whole = (amount: number) => place.money(Math.round(amount));

  // --- KPIs with additional metrics ---
  const {
    startOfDay,
    endOfDay,
    weekStart,
    weekEnd,
    monthStart,
    monthEnd,
    weekLabel,
    monthName,
  } = getPakistanDashboardDates(new Date(), place.zone);

  // Build matters query based on role
  let mattersCountQuery = supabase
    .from("matters")
    .select("id", { count: "exact", head: true })
    .eq("firm_id", profile.firm_id)
    .not("matter_status", "in", '("decided","disposed off")');

  if (!canSeeAll) {
    const userRole = profile?.role;
    if (userRole === "associate" || userRole === "of_counsel") {
      mattersCountQuery = mattersCountQuery.or(`created_by.eq.${user.id},assigned_attorneys.cs.{${user.id}}`);
    } else if (userRole === "paralegal" || userRole === "staff") {
      mattersCountQuery = mattersCountQuery.contains("assigned_attorneys", [user.id]);
    } else {
      mattersCountQuery = mattersCountQuery.eq("id", "00000000-0000-0000-0000-000000000000");
    }
  }

  const [
    { count: activeMattersCount },
    { count: hearingsThisWeekCount },
    { count: totalClientsCount },
    invoicesRes,
    hearingsTodayRes,
  ] = await Promise.all([
    mattersCountQuery,
    supabase
      .from("hearings")
      .select("id", { count: "exact", head: true })
      .eq("firm_id", profile.firm_id)
      .gte("scheduled_at", weekStart.toISOString())
      .lte("scheduled_at", weekEnd.toISOString()),
    supabase
      .from("clients")
      .select("id", { count: "exact", head: true })
      .eq("firm_id", profile.firm_id),
    // Invoices - all team members can see all invoices in their firm
    supabase
      .from("invoices")
      .select("status,total_amount,amount_paid,due_date,issue_date")
      .eq("firm_id", profile.firm_id),
    supabase
      .from("hearings")
      .select(
        `
        id,
        scheduled_at,
        location,
        matter:matters (
          id,
          serial_number,
          case_number,
          court_name,
          client:clients ( full_name )
        )
      `,
      )
      .eq("firm_id", profile.firm_id)
      .gte("scheduled_at", startOfDay.toISOString())
      .lte("scheduled_at", endOfDay.toISOString())
      .order("scheduled_at", { ascending: true }),
  ]);

  const invoiceSummary = invoicesRes.data ?? [];
  const issuedInvoices = invoiceSummary.filter(
    (invoice) => invoice.status !== "draft" && invoice.status !== "void",
  );

  const outstanding =
    issuedInvoices.reduce((sum, invoice) => {
      if (invoice.status === "sent" || invoice.status === "overdue") {
        const paid = Number(invoice.amount_paid ?? 0);
        const total = Number(invoice.total_amount ?? 0);
        return sum + Math.max(total - paid, 0);
      }
      return sum;
    }, 0) ?? 0;

  const today = zoneDate(place.zone);
  const overdueCount = issuedInvoices.filter(
    (invoice) => invoiceDisplayStatus(invoice.status, invoice.due_date, today) === "overdue",
  ).length;

  // Revenue this month (invoices issued this month)
  const revenueThisMonth = issuedInvoices.reduce((sum, invoice) => {
    if (invoice.issue_date) {
      const issueDate = new Date(invoice.issue_date);
      if (issueDate >= monthStart && issueDate <= monthEnd) {
        return sum + Number(invoice.total_amount ?? 0);
      }
    }
    return sum;
  }, 0);

  // Collection rate (total paid / total invoiced)
  const totalInvoiced = issuedInvoices.reduce(
    (sum, invoice) => sum + Number(invoice.total_amount ?? 0),
    0,
  );
  const totalPaid = issuedInvoices.reduce(
    (sum, invoice) => sum + Number(invoice.amount_paid ?? 0),
    0,
  );
  const collectionRate =
    totalInvoiced > 0 ? Math.round((totalPaid / totalInvoiced) * 100) : 0;


  const kpis: KpiRow[] = [
    {
      label: "Active matters",
      value: activeMattersCount ?? 0,
      hint: "Not yet decided",
      href: "/cases",
    },
    {
      label: "Total clients",
      value: totalClientsCount ?? 0,
      hint: "In your firm",
      href: "/clients",
    },
    {
      label: "Hearings this week",
      value: hearingsThisWeekCount ?? 0,
      hint: t.date(weekLabel),
      href: "/calendar",
    },
    {
      label: "Invoiced this month",
      value: whole(revenueThisMonth),
      hint: t("Issued in {0}", [t.date(monthName)]),
      href: "/billing",
    },
    {
      label: "Outstanding invoices",
      value: whole(outstanding),
      hint: t("{0} overdue", [overdueCount]),
      href: "/billing",
    },
    {
      label: "Collection rate",
      value: `${collectionRate}%`,
      hint: t("{0} received", [whole(totalPaid)]),
      href: "/billing",
    },
  ];

  // Transform hearings data to match expected type
  const hearingsToday = (hearingsTodayRes.data ?? []).map((hearing) => ({
    id: hearing.id,
    scheduled_at: hearing.scheduled_at,
    matter: hearing.matter
      ? {
          serial_number: hearing.matter.serial_number,
          case_number: hearing.matter.case_number ?? undefined,
          court_name: hearing.matter.court_name ?? undefined,
          client_name: hearing.matter.client?.full_name ?? undefined,
        }
      : null,
  }));

  const revenueChartData = buildMonthlySeries(issuedInvoices);

  // Get dashboard preferences or use defaults
  const preferences = await getDashboardPreferences();
  let widgets: DashboardWidget[] = preferences?.widgets || [];

  // Create default widgets if none exist
  if (widgets.length === 0) {
    widgets = [
      {
        id: "agenda-widget",
        type: "agenda",
        position: 0,
        size: "large",
        isVisible: true,
      },
      {
        id: "kpi-widget",
        type: "kpi",
        position: 1,
        size: "large",
        isVisible: true,
      },
      {
        id: "chart-widget",
        type: "chart",
        position: 2,
        size: "large",
        isVisible: true,
      },
      {
        id: "ai-assistant-widget",
        type: "ai_assistant",
        position: 3,
        size: "medium",
        isVisible: true,
      },
    ];
  }

  if ((await getFirmAccess(profile.firm_id)).featuresOff.includes("ai")) {
    widgets = widgets.map((widget) => (widget.type === "ai_assistant" ? { ...widget, isVisible: false } : widget));
  }

  const isNewFirm = totalClientsCount === 0 && activeMattersCount === 0;

  return (
    <AppPageShell>
      <AppPageHero
        icon={<LayoutDashboard className="h-5 w-5" />}
        title={place.country === "PK" ? t("Assalam o alaikum, {0}", [displayName]) : t("Hello, {0}", [displayName])}
        description={t.date(formatDay(new Date(), place.zone))}
        actions={
          <div className="grid grid-cols-2 gap-2">
            <Button asChild>
              <Link href="/calendar">{t("Hearings")}</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/cases">{t("Matters")}</Link>
            </Button>
          </div>
        }
      />

      {isNewFirm ? (<section className="sap-card">
          <div className="sap-card-body md:p-5">
            <h2 className="text-lg font-semibold">{t("Start with your first client")}</h2>
            <p className="text-muted-foreground">
              {t("Then open a matter for them, and its hearings and invoices will show up here.")}
            </p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button asChild>
                <Link href="/clients">{t("Add a client")}</Link>
              </Button>
              {canBeListed(profile) ? (<Button asChild variant="outline">
                  <Link href="/my-listing">{t("Add your public listing")}</Link>
                </Button>) : null}
            </div>
          </div>
        </section>) : (<CustomizableDashboard
          initialWidgets={widgets}
          kpis={kpis}
          hearingsToday={hearingsToday}
          revenueChartData={revenueChartData}
          showHeader={true}
        />)}
    </AppPageShell>
  );
}

