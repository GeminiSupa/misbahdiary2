"use server";

import { revalidatePath } from "next/cache";
import { matterStatusOptions } from "@/lib/constants/cases";
import { fail, getMember, officeError, type Result, type Values } from "@/lib/server/office";
import { whyMyFeatureOff } from "@/lib/server/firm-access";

const isDate = (value?: string) => !value || /^\d{4}-\d{2}-\d{2}$/.test(value);

export async function addTask(matterId: string | null, v: Values): Promise<Result> {
  const off = await whyMyFeatureOff("tasks");
  if (off) return fail(off);
  const { db, firmId, userId } = await getMember();
  const title = (v.title ?? "").trim().slice(0, 200);
  if (!title) return fail("Enter the task.");
  if (!isDate(v.due)) return fail("Choose a date");
  const { error } = await db.from("tasks").insert({ firm_id: firmId, matter_id: matterId ?? (v.matter || null), title, due_on: v.due || null, assigned_to: v.person || userId, created_by: userId });
  if (error) return officeError("Could not save the task", error);
  revalidatePath("/", "layout");
  return { success: true };
}

export async function setTaskDone(id: string, done: boolean): Promise<Result> {
  const { db } = await getMember();
  const { data, error } = await db.from("tasks").update({ done_at: done ? new Date().toISOString() : null }).eq("id", id).select("id");
  if (error) return officeError("Could not save the task", error);
  revalidatePath("/", "layout");
  return data?.length ? { success: true } : fail("This task was already removed.");
}

export async function deleteTask(id: string): Promise<Result> {
  const { db } = await getMember();
  const { error } = await db.from("tasks").delete().eq("id", id);
  if (error) return officeError("Could not delete the task", error);
  revalidatePath("/", "layout");
  return { success: true };
}

export async function saveWorkflow(id: string | null, v: Values): Promise<Result> {
  const off = await whyMyFeatureOff("tasks");
  if (off) return fail(off);
  const { db, firmId, isPrincipal } = await getMember();
  if (!isPrincipal) return fail("Only the firm owner or a principal partner can do this.");
  const [event, action] = [v.event, v.event === "case_opened" || v.event === "case_status" ? v.caseAction : v.dateAction];
  if (!["case_opened", "case_status", "hearing_soon", "invoice_overdue"].includes(event) || !["add_tasks", "notify_team", "email_client"].includes(action)) return fail("Choose what should happen.");
  if (event === "case_status" && !matterStatusOptions.some((s) => s.value === v.status)) return fail("Choose a status.");
  const days = Number(v.days || 0);
  if (!Number.isInteger(days) || days < 0 || days > 60) return fail("Choose 0 to 60 days.");
  // One task on each line; "3: Copy the file" is due three days later.
  const tasks = (v.tasks ?? "").split("\n").map((text) => text.trim()).filter(Boolean).slice(0, 20).map((text) => {
    const match = /^(\d{1,3})\s*[:.\-]\s*(.+)$/.exec(text);
    return { days: match ? Number(match[1]) : 0, title: (match?.[2] ?? text).slice(0, 200) };
  });
  if (action === "add_tasks" && !tasks.length) return fail("Write at least one task.");
  const row = {
    firm_id: firmId, name: (v.name ?? "").trim().slice(0, 80), event, event_value: event === "case_status" ? v.status : null, days, action,
    tasks: action === "add_tasks" ? tasks : [], message: action === "add_tasks" ? null : (v.message ?? "").trim().slice(0, 1000) || null, active_since: new Date().toISOString(),
  };
  if (!row.name) return fail("Enter a name.");
  const { error } = id ? await db.from("workflows").update(row).eq("id", id) : await db.from("workflows").insert(row);
  if (error) return officeError("Could not save the automatic step", error);
  revalidatePath("/tasks");
  return { success: true };
}

export async function setWorkflowActive(id: string, active: boolean): Promise<Result> {
  const off = await whyMyFeatureOff("tasks");
  if (off) return fail(off);
  const { db } = await getMember();
  const { error } = await db.from("workflows").update({ active, ...(active ? { active_since: new Date().toISOString() } : {}) }).eq("id", id);
  if (error) return officeError("Could not save the automatic step", error);
  revalidatePath("/tasks");
  return { success: true };
}

export async function deleteWorkflow(id: string): Promise<Result> {
  const { db } = await getMember();
  const { error } = await db.from("workflows").delete().eq("id", id);
  if (error) return officeError("Could not delete the automatic step", error);
  revalidatePath("/tasks");
  return { success: true };
}
