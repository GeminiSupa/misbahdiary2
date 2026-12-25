import { PenLine, Plus } from "lucide-react";
import { setMatterOffice } from "@/app/[locale]/(app)/accounts/actions";
import { cancelSigning, sendForSigning } from "@/app/[locale]/(app)/cases/[id]/signing-actions";
import { addTask } from "@/app/[locale]/(app)/tasks/actions";
import { ActionButton } from "@/components/office/action-button";
import { CopyButton } from "@/components/office/copy-button";
import { FormSheet } from "@/components/office/form-sheet";
import { Card } from "@/components/office/section";
import { TASK_FIELDS, TaskList, type Task } from "@/components/office/task-list";
import { Button } from "@/components/ui/button";
import { StatusPill } from "@/components/ui/status-pill";
import { getSiteUrl } from "@/lib/seo";
import { getOffices } from "@/lib/server/accounts";
import { getMember } from "@/lib/server/office";
import { formatDate } from "@/lib/time";
import { getT } from "#i18n";
import { getFirmAccess } from "@/lib/server/firm-access";

const STATUS = { sent: ["Waiting", "warning"], signed: ["Signed", "success"], declined: ["Declined", "danger"], cancelled: ["Cancelled", "neutral"] } as const;

/** Tasks, documents to sign and the office of one case. Shows nothing until the database update has been run. */
export async function MatterOfficeCards({ matterId }: { matterId: string }) {
  const t = await getT();
  const { db, firmId, userId, isPrincipal } = await getMember();
  const [tasks, signatures, files, people, matter, offices] = await Promise.all([
    db.from("tasks").select(TASK_FIELDS).eq("matter_id", matterId).order("done_at", { ascending: false, nullsFirst: true }).order("due_on", { ascending: true }).limit(50),
    db.from("signature_requests").select("id, title, signer_name, status, access_token, created_at, finished_at, expires_at").eq("matter_id", matterId).order("created_at", { ascending: false }).limit(50),
    db.from("documents").select("id, file_name").eq("matter_id", matterId).eq("mime_type", "application/pdf").order("created_at", { ascending: false }),
    db.from("profiles").select("id, full_name").eq("firm_id", firmId).order("full_name"),
    db.from("matters").select("office_id, client:clients(full_name, email)").eq("id", matterId).maybeSingle(),
    getOffices(),
  ]);
  const { featuresOff } = await getFirmAccess(firmId);
  if (tasks.error || signatures.error) return null;
  const client = matter.data?.client as unknown as { full_name: string | null; email: string | null } | null | undefined;
  const pdfs = (files.data ?? []).map((f) => ({ value: f.id, label: f.file_name }));

  return (
    <>
      {featuresOff.includes("tasks") ? null : <Card title="Tasks" action={<FormSheet trigger="Add task" icon={<Plus />} size="sm" title="Add task" action={addTask.bind(null, matterId)} fields={[
        { name: "title", label: "Task", maxLength: 200 }, { name: "due", label: "Due date", type: "date", optional: true },
        { name: "person", label: "Who does it?", type: "select", defaultValue: userId, options: (people.data ?? []).map((p) => ({ value: p.id, label: p.full_name ?? "Team member" })) }]} />}>
        {tasks.data?.length ? <TaskList tasks={(tasks.data as unknown as Task[]).map((task) => ({ ...task, matter: null }))} /> : <p className="text-sm text-muted-foreground">{t("No tasks for this case.")}</p>}
      </Card>}
      {/* Documents sent earlier stay visible when signing is switched off. */}
      {featuresOff.includes("signing") && !signatures.data?.length ? null : <Card title="Documents to sign" action={featuresOff.includes("signing") ? null :
        <FormSheet trigger="Send to sign" icon={<PenLine />} size="sm" title="Send a document to sign" submit="Send" action={sendForSigning.bind(null, matterId)}
          intro="The signer opens a private link, reads the document and signs on their phone. You both keep a record."
          fields={[
            { name: "title", label: "Title", maxLength: 160, placeholder: "Fee agreement" },
            { name: "source", label: "Document", type: "select", options: [{ value: "text", label: "Write the text here" }, ...(pdfs.length ? [{ value: "file", label: "A PDF from this case" }] : [])] },
            { name: "body", label: "Text to sign", type: "textarea", rows: 8, maxLength: 30000, when: { field: "source", is: ["text"] } },
            { name: "document", label: "PDF", type: "select", options: pdfs, when: { field: "source", is: ["file"] } },
            { name: "signer", label: "Name of the signer", maxLength: 120, defaultValue: client?.full_name ?? "" },
            { name: "email", label: "Email of the signer", type: "email", optional: true, defaultValue: client?.email ?? "", hint: "Leave empty to send the link yourself, for example on WhatsApp." },
            { name: "allowed", type: "checkbox", label: "This is not a power of attorney, will, trust, contract to sell land or a building, cheque or promissory note. Section 31 of the Electronic Transactions Ordinance 2002 leaves these out, so sign them on paper." },
          ]} />
      }>
        {signatures.data?.length ? (
          <ul className="divide-y divide-border">
            {signatures.data.map((s) => {
              const expired = s.status === "sent" && new Date(s.expires_at) < new Date();
              const [label, tone] = expired ? (["Expired", "neutral"] as const) : STATUS[s.status as keyof typeof STATUS];
              return (
                <li key={s.id} className="space-y-2 py-3 first:pt-0 last:pb-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0"><p className="break-words font-medium">{s.title}</p><p className="text-sm text-muted-foreground"><bdi>{s.signer_name}</bdi>{t(", ")}<bdi>{t.date(formatDate(s.finished_at ?? s.created_at))}</bdi></p></div>
                    <StatusPill tone={tone}>{t(label)}</StatusPill>
                  </div>
                  {s.status === "sent" && !expired ? <div className="flex flex-wrap gap-2"><CopyButton text={`${getSiteUrl()}/sign/${s.access_token}`} label="Copy link" /><ActionButton action={cancelSigning.bind(null, s.id)} label="Cancel the document" variant="ghost" confirm={{ title: "Cancel this document?", description: "The link stops working.", button: "Cancel the document" }} /></div> : null}
                  {s.status === "signed" || s.status === "declined" ? <Button asChild size="sm" variant="outline"><a href={`/sign/${s.access_token}`} target="_blank" rel="noopener noreferrer">{t("Open the record")}</a></Button> : null}
                </li>
              );
            })}
          </ul>
        ) : <p className="text-sm text-muted-foreground">{t("Fee agreements, undertakings and consent letters can be signed here.")}</p>}
      </Card>}
      {isPrincipal && offices.length ? (
        <Card title="Office" action={<FormSheet key={matter.data?.office_id} trigger="Change" size="sm" title="Office" intro="The fees of this case are counted in this office's accounts." action={setMatterOffice.bind(null, matterId)}
          fields={[{ name: "office", label: "Office", type: "select", optional: true, placeholder: "Main office", options: offices.map((o) => ({ value: o.id, label: o.name })), defaultValue: matter.data?.office_id ?? "" }]} />}>
          <p>{offices.find((o) => o.id === matter.data?.office_id)?.name ?? t("Main office")}</p>
        </Card>
      ) : null}
    </>
  );
}
