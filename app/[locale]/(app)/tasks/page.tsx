import { ListChecks, Plus } from "lucide-react";
import { addTask, deleteWorkflow, saveWorkflow, setWorkflowActive } from "@/app/[locale]/(app)/tasks/actions";
import { AppPageHero, AppPageShell } from "@/components/layout/app-page-shell";
import { ActionButton } from "@/components/office/action-button";
import { FormSheet, type Field } from "@/components/office/form-sheet";
import { Card, Closed, ViewTabs } from "@/components/office/section";
import { TASK_FIELDS, TaskList, type Task } from "@/components/office/task-list";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusPill } from "@/components/ui/status-pill";
import { matterStatusOptions } from "@/lib/constants/cases";
import { pageMetadata } from "@/lib/i18n/metadata";
import { getMember, notSetUp } from "@/lib/server/office";
import { getT } from "#i18n";

export const generateMetadata = pageMetadata({ title: "Tasks" });

type Workflow = { id: string; name: string; event: string; event_value: string | null; days: number; action: string; tasks: { title: string; days: number }[]; message: string | null; active: boolean };
const CASE = ["case_opened", "case_status"], DATED = ["hearing_soon", "invoice_overdue"];

const workflowFields = (w?: Workflow): Field[] => [
  { name: "name", label: "Name", maxLength: 80, defaultValue: w?.name, placeholder: "New case checklist" },
  { name: "event", label: "When", type: "select", defaultValue: w?.event, options: [
    { value: "case_opened", label: "A case is added" }, { value: "case_status", label: "A case changes status" },
    { value: "hearing_soon", label: "A hearing is near" }, { value: "invoice_overdue", label: "An invoice is overdue" }] },
  { name: "status", label: "New status", type: "select", defaultValue: w?.event_value ?? undefined, when: { field: "event", is: ["case_status"] }, options: matterStatusOptions.map(({ value, label }) => ({ value, label })) },
  { name: "days", label: "Days before the hearing, or after the due date", type: "number", min: "0", max: "60", defaultValue: String(w?.days ?? 1), when: { field: "event", is: DATED } },
  { name: "caseAction", label: "Do this", type: "select", defaultValue: w?.action, when: { field: "event", is: CASE }, options: [{ value: "add_tasks", label: "Add tasks" }, { value: "notify_team", label: "Notify the case team" }] },
  { name: "dateAction", label: "Do this", type: "select", defaultValue: w?.action ?? "email_client", when: { field: "event", is: DATED }, options: [{ value: "email_client", label: "Email the client" }, { value: "notify_team", label: "Notify the case team" }, { value: "add_tasks", label: "Add tasks" }] },
  { name: "tasks", label: "Tasks", type: "textarea", rows: 5, optional: true, defaultValue: w?.tasks.map((x) => (x.days ? `${x.days}: ${x.title}` : x.title)).join("\n"), placeholder: "Get the wakalatnama signed", hint: "If you add tasks: one on each line. Start a line with a number for the days it may take, such as 3: Copy the file." },
  { name: "message", label: "Message", type: "textarea", maxLength: 1000, optional: true, defaultValue: w?.message ?? "", hint: "If you notify or email: extra words of your own. An email always includes the date and place, or the invoice and amount." },
];

export default async function TasksPage({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const t = await getT();
  const { db, firmId, userId, isPrincipal } = await getMember();
  const { view: asked } = await searchParams;
  const view = asked === "done" || (asked === "automatic" && isPrincipal) ? asked : "open";
  const base = db.from("tasks").select(TASK_FIELDS).eq("firm_id", firmId);
  const [{ data: tasks, error }, { data: people }, { data: matters }, { data: workflows }] = await Promise.all([
    view === "done" ? base.not("done_at", "is", null).order("done_at", { ascending: false }).limit(100) : base.is("done_at", null).order("due_on", { ascending: true, nullsFirst: false }).limit(300),
    db.from("profiles").select("id, full_name").eq("firm_id", firmId).order("full_name"),
    db.from("matters").select("id, serial_number, client:clients(full_name)").eq("firm_id", firmId).order("created_at", { ascending: false }).limit(500),
    view === "automatic" ? db.from("workflows").select("*").eq("firm_id", firmId).order("created_at") : Promise.resolve({ data: null }),
  ]);
  if (notSetUp(error)) return <Closed reason="off" />;
  if (error) throw new Error("Could not load the tasks");

  const when = (w: Workflow) =>
    w.event === "case_opened" ? t("When a case is added")
      : w.event === "case_status" ? t("When a case becomes {0}", [t(matterStatusOptions.find((s) => s.value === w.event_value)?.label)])
        : w.event === "hearing_soon" ? t("{0} days before a hearing", [w.days]) : t("{0} days after an invoice is due", [w.days]);
  const what = (w: Workflow) => (w.action === "add_tasks" ? w.tasks.length === 1 ? t("add 1 task") : t("add {0} tasks", [w.tasks.length]) : w.action === "notify_team" ? t("notify the case team") : t("email the client"));

  return (
    <AppPageShell>
      <AppPageHero icon={<ListChecks />} title="Tasks" actions={
        <FormSheet trigger="Add task" icon={<Plus />} variant="default" title="Add task" action={addTask.bind(null, null)} fields={[
          { name: "title", label: "Task", maxLength: 200 },
          { name: "due", label: "Due date", type: "date", optional: true },
          { name: "matter", label: "Case", type: "select", optional: true, options: (matters ?? []).map((m) => ({ value: m.id, label: [m.serial_number, (m.client as unknown as { full_name: string | null } | null)?.full_name].filter(Boolean).join(" · ") })) },
          { name: "person", label: "Who does it?", type: "select", defaultValue: userId, options: (people ?? []).map((p) => ({ value: p.id, label: p.full_name ?? "Team member" })) },
        ]} />
      } />
      <ViewTabs base="/tasks" current={view} views={[["open", "To do"], ["done", "Done"], ...(isPrincipal ? [["automatic", "Automatic steps"] as [string, string]] : [])]} />
      {view === "automatic" ? (
        <Card title="Automatic steps" note="Lawyer Diary does these for you. Case steps happen at once. Hearing and invoice steps run every morning." action={<FormSheet trigger="Add step" icon={<Plus />} size="sm" variant="default" title="Add automatic step" action={saveWorkflow.bind(null, null)} fields={workflowFields()} />}>
          {workflows?.length ? (
            <ul className="divide-y divide-border">
              {(workflows as Workflow[]).map((w) => (
                <li key={w.id} className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0">
                  <div className="min-w-0"><p className="font-semibold">{w.name} {w.active ? null : <StatusPill>{t("Off")}</StatusPill>}</p><p className="text-sm text-muted-foreground">{when(w)}{t.locale === "ur" ? "، " : ", "}{what(w)}</p></div>
                  <div className="flex flex-wrap gap-1">
                    <FormSheet key={JSON.stringify(w)} trigger="Edit" size="sm" title="Edit automatic step" action={saveWorkflow.bind(null, w.id)} fields={workflowFields(w)} />
                    <ActionButton action={setWorkflowActive.bind(null, w.id, !w.active)} label={w.active ? "Turn off" : "Turn on"} variant="ghost" />
                    <ActionButton action={deleteWorkflow.bind(null, w.id)} label="Delete" variant="ghost" confirm={{ title: "Delete this step?", description: "Tasks it already added stay.", button: "Delete" }} />
                  </div>
                </li>
              ))}
            </ul>
          ) : <p className="text-sm text-muted-foreground">{t("Nothing yet. Start with a checklist for new cases, or an email to the client the day before a hearing.")}</p>}
        </Card>
      ) : tasks?.length ? <Card title={view === "done" ? "Done" : "To do"}><TaskList tasks={tasks as unknown as Task[]} /></Card>
        : <EmptyState icon={<ListChecks />} title={view === "done" ? "Nothing done yet" : "No tasks"} description={view === "done" ? undefined : "Add what needs doing, with a date and a person."} />}
    </AppPageShell>
  );
}
