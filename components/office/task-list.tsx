import { RotateCcw, Trash2, Check } from "lucide-react";
import { deleteTask, setTaskDone } from "@/app/[locale]/(app)/tasks/actions";
import Link from "@/components/i18n/link";
import { ActionButton } from "@/components/office/action-button";
import { formatDate, pakistanDate } from "@/lib/time";
import { cn } from "@/lib/utils";
import { useT } from "#i18n";

export type Task = {
  id: string; title: string; due_on: string | null; done_at: string | null; matter_id: string | null;
  person: { full_name: string | null } | null; matter?: { serial_number: string | null } | null;
};
export const TASK_FIELDS = "id, title, due_on, done_at, matter_id, person:profiles!tasks_assigned_to_fkey(full_name), matter:matters(serial_number)";

export function TaskList({ tasks }: { tasks: Task[] }) {
  const t = useT();
  const today = pakistanDate();
  return (
    <ul className="divide-y divide-border">
      {tasks.map((task) => {
        const late = !task.done_at && task.due_on !== null && task.due_on < today;
        return (
          <li key={task.id} className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0">
            <div className="min-w-0">
              <p className={cn("break-words font-medium", task.done_at && "text-muted-foreground line-through")}>{task.title}</p>
              <p className="flex flex-wrap gap-x-2 text-sm text-muted-foreground">
                {task.due_on ? <span className={cn(late && "font-medium text-destructive")}>{late ? t("Was due {0}", [t.date(formatDate(task.due_on))]) : t("Due {0}", [t.date(formatDate(task.due_on))])}</span> : null}
                {task.person?.full_name ? <span>{task.person.full_name}</span> : null}
                {task.matter?.serial_number ? <Link href={`/cases/${task.matter_id}`} className="underline">{task.matter.serial_number}</Link> : null}
              </p>
            </div>
            <div className="flex shrink-0 gap-1">
              {task.done_at
                ? <><ActionButton action={setTaskDone.bind(null, task.id, false)} label="Undo" icon={<RotateCcw />} variant="ghost" /><ActionButton action={deleteTask.bind(null, task.id)} label="Delete" icon={<Trash2 />} variant="ghost" /></>
                : <ActionButton action={setTaskDone.bind(null, task.id, true)} label="Done" icon={<Check />} />}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
