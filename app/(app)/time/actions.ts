"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { publicError } from "@/lib/server/public-error";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { pakistanDate, pakistanInputToIso } from "@/lib/time";
import { FORGOTTEN_TIMER_MINUTES, timeAmount, timeEntrySchema, type TimeEntryInput } from "@/lib/validation/time-entry";

type Result = { success: boolean; message?: string; fieldErrors?: Record<string, string[] | undefined> };
const fail = (message: string): Result => ({ success: false, message });

async function getWorker() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in");
  const { data: profile } = await supabase.from("profiles").select("firm_id, role").eq("id", user.id).maybeSingle();
  if (!profile?.firm_id) redirect("/onboarding");
  return { supabase, userId: user.id, firmId: profile.firm_id, role: profile.role };
}
type Worker = Awaited<ReturnType<typeof getWorker>>;

async function matterInFirm({ supabase, firmId }: Worker, matterId: string) {
  const { data } = await supabase.from("matters").select("id").eq("id", matterId).eq("firm_id", firmId).maybeSingle();
  return Boolean(data);
}

/** An entry this person may change: their own, or anyone's for the firm owner and principal partners. Never one already billed. */
async function getEditableEntry(worker: Worker, id: string) {
  const { supabase, firmId, userId, role } = worker;
  if (!z.uuid().safeParse(id).success) return { error: "This time was already removed." };
  const { data: entry } = await supabase
    .from("time_entries")
    .select("id, user_id, started_at, ended_at, invoice_id")
    .eq("id", id)
    .eq("firm_id", firmId)
    .maybeSingle();
  if (!entry) return { error: "This time was already removed." };
  if (entry.user_id !== userId && role !== "principal_partner") {
    const { data: firm } = await supabase.from("firms").select("owner_id").eq("id", firmId).maybeSingle();
    if (firm?.owner_id !== userId) return { error: "Only the person who worked this time, or a principal partner, can change it." };
  }
  if (entry.invoice_id) return { error: "This time is on an invoice. Take it off the invoice first." };
  return { entry };
}

export async function startTimer(matterId: string): Promise<Result> {
  const worker = await getWorker();
  const { supabase, firmId, userId } = worker;
  if (!z.uuid().safeParse(matterId).success || !(await matterInFirm(worker, matterId))) return fail("This case was not found.");

  const { data: running, error: runningError } = await supabase
    .from("time_entries")
    .select("id")
    .eq("user_id", userId)
    .is("ended_at", null)
    .limit(1);
  if (runningError) return fail(publicError("Could not start the timer", runningError));
  if (running.length) return fail("You already have a timer running. Stop it first.");

  const { error } = await supabase
    .from("time_entries")
    .insert({ firm_id: firmId, matter_id: matterId, user_id: userId, started_at: new Date().toISOString() });
  if (error) return fail(publicError("Could not start the timer", error));
  revalidatePath("/", "layout");
  return { success: true };
}

/** Saves the time at once, so nothing is lost if the page closes. Details can be added after. */
export async function stopTimer(id: string): Promise<Result> {
  const { supabase, userId } = await getWorker();
  const { data: entry } = await supabase
    .from("time_entries")
    .select("id, started_at")
    .eq("id", id)
    .eq("user_id", userId)
    .is("ended_at", null)
    .maybeSingle();
  if (!entry) {
    revalidatePath("/", "layout");
    return fail("This timer was already stopped.");
  }

  const { data: last } = await supabase
    .from("time_entries")
    .select("billing_rate")
    .eq("user_id", userId)
    .not("billing_rate", "is", null)
    .order("created_at", { ascending: false })
    .limit(1);

  const now = new Date();
  const minutes = Math.max(1, Math.ceil((now.getTime() - new Date(entry.started_at).getTime()) / 60_000));
  // No rate on a forgotten timer: it cannot be billed until someone corrects it.
  const forgotten = minutes > FORGOTTEN_TIMER_MINUTES;
  const rate = forgotten || last?.[0]?.billing_rate == null ? null : Number(last[0].billing_rate);
  const { error } = await supabase
    .from("time_entries")
    .update({ ended_at: now.toISOString(), duration_minutes: minutes, billing_rate: rate, amount: timeAmount(minutes, rate) })
    .eq("id", id)
    .is("ended_at", null);
  if (error) return fail(publicError("Could not stop the timer", error));
  revalidatePath("/", "layout");
  return {
    success: true,
    message: forgotten
      ? "The timer ran for more than 12 hours. Correct the time on the case before you bill it."
      : rate === null
        ? "Add what you did and your hourly rate on the case."
        : "Add what you did on the case.",
  };
}

/** Adds time by hand, or corrects an entry when `id` is given. */
export async function saveTimeEntry(input: TimeEntryInput, id?: string): Promise<Result> {
  const worker = await getWorker();
  const { supabase, firmId, userId } = worker;
  const parsed = timeEntrySchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, message: "Please check the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const { matterId, date, minutes, description, billable, rate } = parsed.data;
  if (date > pakistanDate()) return { success: false, fieldErrors: { date: ["The date cannot be in the future."] } };
  if (!(await matterInFirm(worker, matterId))) return fail("This case was not found.");

  const existing = id ? await getEditableEntry(worker, id) : null;
  if (existing?.error) return fail(existing.error);
  if (existing?.entry && !existing.entry.ended_at) return fail("Stop the timer before you change this time.");

  const sameDay = existing?.entry && pakistanDate(existing.entry.started_at) === date;
  const startedAt = sameDay ? existing.entry!.started_at : pakistanInputToIso(`${date}T00:00`)!;
  const values = {
    matter_id: matterId,
    started_at: startedAt,
    ended_at: new Date(new Date(startedAt).getTime() + minutes * 60_000).toISOString(),
    duration_minutes: minutes,
    description: description || null,
    billable,
    billing_rate: billable ? rate : null,
    amount: billable ? timeAmount(minutes, rate) : null,
  };
  const { data, error } = id
    ? await supabase.from("time_entries").update(values).eq("id", id).eq("firm_id", firmId).is("invoice_id", null).select("id")
    : await supabase.from("time_entries").insert({ ...values, firm_id: firmId, user_id: userId }).select("id");
  if (error) return fail(publicError("Could not save the time", error));
  if (!data?.length) return fail("This time has just been billed or removed. Reload the page.");
  revalidatePath("/", "layout");
  return { success: true };
}

export async function deleteTimeEntry(id: string): Promise<Result> {
  const worker = await getWorker();
  const { error: refused } = await getEditableEntry(worker, id);
  if (refused) return fail(refused);
  const { error } = await worker.supabase.from("time_entries").delete().eq("id", id).eq("firm_id", worker.firmId).is("invoice_id", null);
  if (error) return fail(publicError("Could not delete the time", error));
  revalidatePath("/", "layout");
  return { success: true };
}
