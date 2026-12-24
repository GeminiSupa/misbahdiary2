"use client";

import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusPill, toneForStatus } from "@/components/ui/status-pill";
import { useT } from "#i18n";

type ClientProgressEntry = {
  id: string;
  date: string;
  details: string;
  stage: string | null;
  court_name: string | null;
  hearing_date: string | null;
  next_hearing_reason: string | null;
};

type ClientCase = {
  id: string;
  matter_id?: string;
  case_number: string;
  title: string;
  status: string;
  case_type: string | null;
  court_name: string | null;
  filing_date: string | null;
  progress: ClientProgressEntry[];
};

type ClientHearing = {
  id: string;
  case_id: string | null;
  matter_id: string | null;
  scheduled_at: string;
  status: string;
  location: string | null;
  judge: string | null;
  notes: string | null;
};

type ClientPayment = {
  id: string;
  case_id: string | null;
  matter_id: string | null;
  invoice_number: string;
  status: string;
  issue_date: string;
  due_date: string | null;
  paid_at: string | null;
  total_amount: number;
  amount_paid: number;
  billing_currency: string;
};

type ApiResponse<T> = {
  data: T[];
  message?: string;
};

function formatDate(dateString: string | null | undefined): string {
  if (!dateString) return "-";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("en-PK", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Karachi" }).format(date);
}

function formatCurrency(amount: number, currencyCode: string): string {
  try {
    return new Intl.NumberFormat("en-PK", {
      style: "currency",
      currencyDisplay: "code",
      currency: currencyCode || "PKR",
      maximumFractionDigits: 0,
    }).format(amount ?? 0);
  } catch {
    return `${amount ?? 0}`;
  }
}

function formatDateOnly(dateString: string | null | undefined): string {
  if (!dateString) return "-";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("en-PK", { dateStyle: "medium", timeZone: "Asia/Karachi" }).format(date);
}

const sentence = (value: string) => value.charAt(0).toUpperCase() + value.slice(1).replace(/_/g, " ");

function truncate(text: string, max: number): string {
  const t = text.trim();
  if (t.length <= max) return t;
  return `${t.slice(0, max - 1)}…`;
}

type Row = { key: string; title: React.ReactNode; fields: Array<[string, React.ReactNode]> };

function RowList({ rows, empty }: { rows: Row[]; empty: string }) {
  const tr = useT();
  if (rows.length === 0) {
    return <p className="text-sm text-muted-foreground">{empty}</p>;
  }
  return (
    <ul className="divide-y divide-border">
      {rows.map((row) => (
        <li key={row.key} className="py-3 first:pt-0 last:pb-0">
          <p className="font-medium leading-snug">{typeof row.title === "string" ? tr(row.title) : row.title}</p>
          <dl className="mt-2 grid grid-cols-[6rem_1fr] gap-x-3 gap-y-1 text-sm">
            {row.fields.map(([label, value]) => (
              <div key={label} className="contents">
                <dt className="text-muted-foreground">{tr(label)}</dt>
                <dd className="min-w-0 break-words">{value}</dd>
              </div>
            ))}
          </dl>
        </li>
      ))}
    </ul>
  );
}

export function ClientDashboard() {
  const tr = useT();
  const [cases, setCases] = useState<ClientCase[]>([]);
  const [hearings, setHearings] = useState<ClientHearing[]>([]);
  const [payments, setPayments] = useState<ClientPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function loadDashboard() {
      setLoading(true);
      setError(null);

      try {
        const [casesRes, hearingsRes, paymentsRes] = await Promise.all([
          fetch("/api/client/cases", { method: "GET", cache: "no-store" }),
          fetch("/api/client/hearings", { method: "GET", cache: "no-store" }),
          fetch("/api/client/payments", { method: "GET", cache: "no-store" }),
        ]);

        if (!casesRes.ok || !hearingsRes.ok || !paymentsRes.ok) {
          if ([casesRes.status, hearingsRes.status, paymentsRes.status].includes(401)) {
            throw new Error("Please sign in to continue.");
          }
          if ([casesRes.status, hearingsRes.status, paymentsRes.status].includes(403)) {
            throw new Error("You do not have access to the client portal.");
          }
          throw new Error("Could not load dashboard data.");
        }

        const [casesJson, hearingsJson, paymentsJson] = (await Promise.all([
          casesRes.json(),
          hearingsRes.json(),
          paymentsRes.json(),
        ])) as [ApiResponse<ClientCase>, ApiResponse<ClientHearing>, ApiResponse<ClientPayment>];

        if (!mounted) return;
        setCases(
          (casesJson.data ?? []).map((c) => ({
            ...c,
            progress: Array.isArray(c.progress) ? c.progress : [],
          })),
        );
        setHearings(hearingsJson.data ?? []);
        setPayments(paymentsJson.data ?? []);
      } catch (err) {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : "Something went wrong.");
      } finally {
        if (mounted) setLoading(false);
      }
    }

    void loadDashboard();
    return () => {
      mounted = false;
    };
  }, []);

  const nextUpcomingHearing = useMemo(() => {
    const now = Date.now();
    return hearings
      .filter((hearing) => hearing.status !== "cancelled" && new Date(hearing.scheduled_at).getTime() >= now)
      .sort((a, b) => new Date(a.scheduled_at).getTime() - new Date(b.scheduled_at).getTime())[0] ?? null;
  }, [hearings]);

  const hearingHistory = useMemo(
    () => hearings.filter((hearing) => !nextUpcomingHearing || hearing.id !== nextUpcomingHearing.id),
    [hearings, nextUpcomingHearing],
  );

  const recentProgressRows = useMemo(() => {
    const rows: Array<ClientProgressEntry & { matterLabel: string }> = [];
    for (const c of cases) {
      for (const p of c.progress) {
        rows.push({ ...p, matterLabel: c.title });
      }
    }
    rows.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    return rows.slice(0, 50);
  }, [cases]);

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 p-4 sm:p-6">
      <h1 className="text-xl font-bold tracking-tight sm:text-2xl">{tr("My case")}</h1>

      {loading ? <p className="text-sm text-muted-foreground">{tr("Loading…")}</p> : null}
      {error ? (<Card>
          <CardContent className="pt-6">
            <p className="text-sm text-destructive">{tr.msg(error)}</p>
          </CardContent>
        </Card>) : null}

      {!loading && !error ? (<>
          <Card>
            <CardHeader>
              <CardTitle>{tr("Next hearing")}</CardTitle>
            </CardHeader>
            <CardContent>
              {nextUpcomingHearing ? (<div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-lg font-semibold">{tr.date(formatDate(nextUpcomingHearing.scheduled_at))}</p>
                    <StatusPill tone={toneForStatus(nextUpcomingHearing.status)}>{tr(sentence(nextUpcomingHearing.status))}</StatusPill>
                  </div>
                  {nextUpcomingHearing.location ? (<p className="text-sm text-muted-foreground">{tr("Location: {0}", [nextUpcomingHearing.location])}</p>) : null}
                  {nextUpcomingHearing.judge ? (<p className="text-sm text-muted-foreground">{tr("Judge: {0}", [nextUpcomingHearing.judge])}</p>) : null}
                </div>) : (<p className="text-sm text-muted-foreground">{tr("No hearing scheduled.")}</p>)}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{tr("My matters")}</CardTitle>
            </CardHeader>
            <CardContent>
              <RowList
                empty={tr("No matters found.")}
                rows={cases.map((caseItem) => {
                  const latest = caseItem.progress[0];
                  return {
                    key: caseItem.id,
                    title: caseItem.title,
                    fields: [
                      ["Reference", caseItem.case_number],
                      ["Status", tr(sentence(caseItem.status))],
                      ["Court", tr(caseItem.court_name) || "-"],
                      [
                        "Latest",
                        latest
                          ? `${tr.date(formatDateOnly(latest.date))}${latest.stage ? ` · ${latest.stage}` : ""}: ${truncate(latest.details, 120)}`
                          : "—",
                      ],
                    ],
                  };
                })}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{tr("Updates from your lawyer")}</CardTitle>
            </CardHeader>
            <CardContent>
              <RowList
                empty={tr("No progress entries yet.")}
                rows={recentProgressRows.map((row) => ({
                  key: row.id,
                  title: `${tr.date(formatDateOnly(row.date))} · ${truncate(row.matterLabel, 48)}`,
                  fields: [
                    ["Stage", row.stage || "—"],
                    ["Details", row.details],
                  ],
                }))}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{tr("Other hearings")}</CardTitle>
            </CardHeader>
            <CardContent>
              <RowList
                empty={tr("No hearing history found.")}
                rows={hearingHistory.map((hearing) => ({
                  key: hearing.id,
                  title: tr.date(formatDate(hearing.scheduled_at)),
                  fields: [
                    ["Status", tr(sentence(hearing.status))],
                    ["Location", hearing.location || "-"],
                    ["Judge", hearing.judge || "-"],
                  ],
                }))}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{tr("Invoices")}</CardTitle>
            </CardHeader>
            <CardContent>
              <RowList
                empty={tr("No payment history found.")}
                rows={payments.map((payment) => ({
                  key: payment.id,
                  title: tr("Invoice {0}", [payment.invoice_number]),
                  fields: [
                    ["Status", tr(sentence(payment.status))],
                    ["Issued", tr.date(formatDateOnly(payment.issue_date))],
                    ["Paid", tr.date(formatDateOnly(payment.paid_at))],
                    ["Total", formatCurrency(payment.total_amount, payment.billing_currency)],
                    ["Received", formatCurrency(payment.amount_paid, payment.billing_currency)],
                  ],
                }))}
              />
            </CardContent>
          </Card>
        </>) : null}
    </div>
  );
}
