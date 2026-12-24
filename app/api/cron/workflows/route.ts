import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { sendEmail } from "@/lib/email/service";
import { pkr } from "@/lib/money";
import { officeAdmin } from "@/lib/server/signing";
import { formatDate, formatDateTime } from "@/lib/time";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

type Job = {
  workflow: string; subject: string; event: string; email: string; client_name: string | null; firm_name: string; message: string | null;
  invoice_number: string | null; amount: number | null; happens_at: string; place: string | null; case_name: string | null;
};

function letter(job: Job) {
  const hearing = job.event === "hearing_soon";
  const fact = hearing
    ? `The next hearing of your case ${job.case_name} is on ${formatDateTime(job.happens_at)}${job.place ? `, at ${job.place}` : ""}.`
    : `Invoice ${job.invoice_number} was due on ${formatDate(job.happens_at)}. ${pkr(Number(job.amount))} is still to be paid. If you have already paid, please tell us.`;
  return {
    subject: (hearing ? `Your hearing on ${formatDate(job.happens_at)}` : `Reminder: invoice ${job.invoice_number}`).replace(/[\r\n]+/g, " "),
    text: [`Dear ${job.client_name || "client"},`, fact, job.message, job.firm_name].filter(Boolean).join("\n\n"),
  };
}

/** Vercel calls this every morning with CRON_SECRET. */
export async function GET(request: Request) {
  const expected = Buffer.from(`Bearer ${process.env.CRON_SECRET ?? ""}`);
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  if (!process.env.CRON_SECRET || given.length !== expected.length || !timingSafeEqual(given, expected)) return NextResponse.json({ error: "Not allowed" }, { status: 401 });

  const { data, error } = await officeAdmin.rpc("workflow_run_due");
  if (error) {
    console.error("[Could not run the automatic steps]", error.message);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
  const jobs = (data ?? []) as Job[];
  let sent = 0;
  // Resend accepts a few emails a second.
  for (let i = 0; i < jobs.length; i += 2) {
    const results = await Promise.all(jobs.slice(i, i + 2).map(async (job) => ({ job, ok: (await sendEmail({ to: job.email, ...letter(job) })).success })));
    for (const { job, ok } of results) {
      if (ok) sent += 1;
      // Not sent: forget that it ran, so tomorrow tries again.
      else await officeAdmin.from("workflow_runs").delete().eq("workflow_id", job.workflow).eq("subject", job.subject);
    }
    if (i + 2 < jobs.length) await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  return NextResponse.json({ sent, failed: jobs.length - sent });
}
