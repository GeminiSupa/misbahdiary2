"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { canUserSeeAllCases } from "@/lib/server/access-control";
import { invoiceDisplayStatus } from "@/lib/constants/invoices";
import { pakistanDate } from "@/lib/time";
import { getPakistanDashboardDates } from "@/lib/dashboard/date-ranges";

export type DashboardAiContext = {
  firmId: string;
  userId: string;
  firmName: string;
  userName: string;
  kpis: Array<{ label: string; value: string | number; hint: string }>;
  hearingsToday: Array<{
    time: string;
    matter: string;
    court: string;
  }>;
};

export async function buildDashboardAiContext(): Promise<DashboardAiContext | null> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("firm_id, full_name")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile?.firm_id) return null;

  const { data: firm } = await supabase
    .from("firms")
    .select("name")
    .eq("id", profile.firm_id)
    .maybeSingle();

  const canSeeAll = await canUserSeeAllCases(user.id, profile.firm_id);
  const displayName = profile.full_name || user.email?.split("@")[0] || "User";

  const {
    startOfDay,
    endOfDay,
    weekStart,
    weekEnd,
    monthStart,
    monthEnd,
    weekLabel,
    monthName,
  } = getPakistanDashboardDates();

  let mattersCountQuery = supabase
    .from("matters")
    .select("id", { count: "exact", head: true })
    .eq("firm_id", profile.firm_id)
    .not("matter_status", "in", '("decided","disposed off")');

  if (!canSeeAll) {
    const { data: roleProfile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    const userRole = roleProfile?.role;
    if (userRole === "associate" || userRole === "of_counsel") {
      mattersCountQuery = mattersCountQuery.or(
        `created_by.eq.${user.id},assigned_attorneys.cs.{${user.id}}`,
      );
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
        matter:matters (
          serial_number,
          case_number,
          court_name
        )
      `,
      )
      .eq("firm_id", profile.firm_id)
      .gte("scheduled_at", startOfDay.toISOString())
      .lte("scheduled_at", endOfDay.toISOString())
      .order("scheduled_at", { ascending: true }),
  ]);

  const invoiceSummary = (invoicesRes.data ?? []).filter(
    (invoice) => invoice.status !== "draft" && invoice.status !== "void",
  );

  const outstanding = invoiceSummary.reduce((sum, invoice) => {
    if (invoice.status === "sent" || invoice.status === "overdue") {
      const paid = Number(invoice.amount_paid ?? 0);
      const total = Number(invoice.total_amount ?? 0);
      return sum + Math.max(total - paid, 0);
    }
    return sum;
  }, 0);

  const overdueCount = invoiceSummary.filter(
    (invoice) => invoiceDisplayStatus(invoice.status, invoice.due_date, pakistanDate()) === "overdue",
  ).length;

  const revenueThisMonth = invoiceSummary.reduce((sum, invoice) => {
    if (invoice.issue_date) {
      const issueDate = new Date(invoice.issue_date);
      if (issueDate >= monthStart && issueDate <= monthEnd) {
        return sum + Number(invoice.total_amount ?? 0);
      }
    }
    return sum;
  }, 0);

  const totalInvoiced = invoiceSummary.reduce(
    (sum, invoice) => sum + Number(invoice.total_amount ?? 0),
    0,
  );
  const totalPaid = invoiceSummary.reduce(
    (sum, invoice) => sum + Number(invoice.amount_paid ?? 0),
    0,
  );
  const collectionRate = totalInvoiced > 0 ? Math.round((totalPaid / totalInvoiced) * 100) : 0;

  const currency = new Intl.NumberFormat("en-PK", {
    style: "currency",
    currencyDisplay: "code",
    currency: "PKR",
    maximumFractionDigits: 0,
  });

  const hearingsToday = (hearingsTodayRes.data ?? []).map((hearing) => ({
    time: new Intl.DateTimeFormat("en-PK", {
      timeZone: "Asia/Karachi",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).format(new Date(hearing.scheduled_at)),
    matter:
      hearing.matter?.serial_number || hearing.matter?.case_number || "Unnamed matter",
    court: hearing.matter?.court_name ?? "Court not set",
  }));

  return {
    firmId: profile.firm_id,
    userId: user.id,
    firmName: firm?.name ?? "Your firm",
    userName: displayName,
    kpis: [
      {
        label: "Active matters",
        value: activeMattersCount ?? 0,
        hint: "Open litigation and advisory work",
      },
      {
        label: "Total clients",
        value: totalClientsCount ?? 0,
        hint: "All registered clients",
      },
      {
        label: "Hearings this week",
        value: hearingsThisWeekCount ?? 0,
        hint: weekLabel,
      },
      {
        label: "Invoiced this month",
        value: currency.format(revenueThisMonth),
        hint: `Issued in ${monthName}`,
      },
      {
        label: "Outstanding invoices",
        value: currency.format(outstanding),
        hint: `${overdueCount} overdue`,
      },
      {
        label: "Collection rate",
        value: `${collectionRate}%`,
        hint: `Paid: ${currency.format(totalPaid)} / Invoiced: ${currency.format(totalInvoiced)}`,
      },
    ],
    hearingsToday,
  };
}
