"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { FEATURE_KEYS, FIRM_PAYMENT_METHODS } from "@/lib/constants/plans";
import { plansDb } from "@/lib/server/firm-access";
import { publicError } from "@/lib/server/public-error";
import { getSuperAdminId, logAdminAction } from "@/lib/server/super-admin";
import { supabaseAdminClient } from "@/lib/supabase/admin";
import { pakistanDate } from "@/lib/time";

type Result = { success: boolean; message?: string };
type Values = Record<string, string>;
const fail = (message: string): Result => ({ success: false, message });
const DENIED = "Access denied.";
const isId = (value: string) => z.uuid().safeParse(value).success;
const isDate = (value?: string) => z.iso.date().safeParse(value).success;

const done = (): Result => {
  // Limits and switched-off pages show everywhere in the app.
  revalidatePath("/", "layout");
  return { success: true };
};

/** A whole number, null when left empty, undefined when it is not a number. */
function wholeNumber(value: string | undefined): number | null | undefined {
  if (!value?.trim()) return null;
  const number = Number(value);
  return Number.isInteger(number) && number >= 0 && number <= 10_000_000 ? number : undefined;
}

function readLimits(v: Values) {
  const limits = { max_users: wholeNumber(v.users), max_cases: wholeNumber(v.cases), max_storage_mb: wholeNumber(v.storage) };
  return Object.values(limits).includes(undefined) ? null : (limits as Record<keyof typeof limits, number | null>);
}

export async function savePlan(id: string | null, v: Values): Promise<Result> {
  if (!(await getSuperAdminId())) return fail(DENIED);
  const name = (v.name ?? "").trim().slice(0, 60);
  const price = Number(v.price || 0);
  const limits = readLimits(v);
  if (!name) return fail("Enter a name.");
  if (!Number.isFinite(price) || price < 0 || price > 9_999_999 || !limits) return fail("Enter whole numbers, or leave the box empty.");
  const row = {
    name, price_monthly: Math.round(price * 100) / 100,
    max_users: limits.max_users ?? 0, max_cases: limits.max_cases ?? 0, max_storage_mb: limits.max_storage_mb ?? 0,
    features_off: FEATURE_KEYS.filter((key) => v[key] !== "yes"),
  };
  const { data, error } = id
    ? await plansDb.from("plans").update(row).eq("id", id).select("id")
    : await plansDb.from("plans").insert(row).select("id");
  if (error?.code === "23505") return fail("You already have a plan with this name.");
  if (error) return fail(publicError("Could not save the plan", error));
  if (!data.length) return fail("This plan was not found.");
  await logAdminAction({ action: id ? "admin_plan_changed" : "admin_plan_added", entityType: "plan", entityId: data[0].id, details: { name } });
  return done();
}

export async function deletePlan(id: string): Promise<Result> {
  if (!(await getSuperAdminId())) return fail(DENIED);
  const { data, error } = await plansDb.from("plans").delete().eq("id", id).eq("is_default", false).select("name");
  if (["23503", "23001"].includes(error?.code ?? "")) return fail("Move its firms to another plan first.");
  if (error) return fail(publicError("Could not delete the plan", error));
  if (!data.length) return fail("The plan for new firms cannot be deleted.");
  await logAdminAction({ action: "admin_plan_deleted", entityType: "plan", entityId: id, details: { name: data[0].name } });
  return done();
}

export async function makeDefaultPlan(id: string): Promise<Result> {
  if (!(await getSuperAdminId())) return fail(DENIED);
  const { error } = await plansDb.rpc("admin_set_default_plan", { p_plan: id });
  if (error) return fail(publicError("Could not change the plan for new firms", error));
  await logAdminAction({ action: "admin_default_plan_changed", entityType: "plan", entityId: id });
  return done();
}

export async function setFirmsPlan(firmIds: string[], planId: string): Promise<Result> {
  if (!(await getSuperAdminId())) return fail(DENIED);
  if (!firmIds.length || firmIds.length > 500 || !firmIds.every(isId)) return fail("Choose at least one.");
  const { data: plan } = await plansDb.from("plans").select("name").eq("id", planId).maybeSingle();
  if (!plan) return fail("This plan was not found.");
  const { error } = await plansDb.from("firm_access")
    .upsert(firmIds.map((firm_id) => ({ firm_id, plan_id: planId, updated_at: new Date().toISOString() })), { onConflict: "firm_id" });
  if (error) return fail(publicError("Could not change the plan", error));
  const { data: firms } = await supabaseAdminClient.from("firms").select("name").in("id", firmIds);
  await logAdminAction({ action: "admin_firm_plan_changed", entityType: "firm", entityId: firmIds.length === 1 ? firmIds[0] : undefined, details: { plan: plan.name, firms: firms?.map((firm) => firm.name).join(", ") } });
  return done();
}

/** The plan of one firm and what differs from it. */
export async function saveFirmAccess(firmId: string, v: Values): Promise<Result> {
  if (!(await getSuperAdminId())) return fail(DENIED);
  const limits = readLimits(v);
  if (!limits) return fail("Enter whole numbers, or leave the box empty.");
  if (!isId(v.plan ?? "")) return fail("This plan was not found.");
  const { error } = await plansDb.from("firm_access").upsert({
    firm_id: firmId, plan_id: v.plan, ...limits,
    features_on: FEATURE_KEYS.filter((key) => v[key] === "on"),
    features_off: FEATURE_KEYS.filter((key) => v[key] === "off"),
    note: (v.note ?? "").trim().slice(0, 1000) || null,
    updated_at: new Date().toISOString(),
  }, { onConflict: "firm_id" });
  if (error) return fail(publicError("Could not save the firm's plan", error));
  const [{ data: firm }, { data: plan }] = await Promise.all([
    supabaseAdminClient.from("firms").select("name").eq("id", firmId).maybeSingle(),
    plansDb.from("plans").select("name").eq("id", v.plan).maybeSingle(),
  ]);
  await logAdminAction({ action: "admin_firm_plan_changed", entityType: "firm", entityId: firmId, details: { name: firm?.name, plan: plan?.name } });
  return done();
}

export async function setFirmPaused(firmId: string, paused: boolean): Promise<Result> {
  if (!(await getSuperAdminId())) return fail(DENIED);
  const { data: firm } = await supabaseAdminClient.from("firms").select("name").eq("id", firmId).maybeSingle();
  const { data: access } = await plansDb.rpc("firm_limits", { p_firm: firmId }).maybeSingle();
  if (!firm || !access) return fail("Firm not found.");
  const { error } = await plansDb.from("firm_access").upsert({
    firm_id: firmId, plan_id: (access as { plan_id: string }).plan_id, paused, updated_at: new Date().toISOString(),
  }, { onConflict: "firm_id" });
  if (error) return fail(publicError("Could not update the firm", error));
  await logAdminAction({ action: paused ? "admin_firm_paused" : "admin_firm_opened", entityType: "firm", entityId: firmId, details: { name: firm.name } });

  if (paused) {
    // Signing them out makes open tabs reload, so the pause takes effect at once.
    const { data: members, error: memberError } = await supabaseAdminClient.from("profiles").select("id").eq("firm_id", firmId).eq("is_super_admin", false);
    const ended = await Promise.all((members ?? []).map((member) => supabaseAdminClient.rpc("admin_end_sessions", { p_user_id: member.id })));
    if (memberError || ended.some((result) => result.error)) {
      revalidatePath("/", "layout");
      return { success: true, message: "Paused, but some people may keep a page open until they reload it." };
    }
  }
  return done();
}

export async function recordFirmPayment(v: Values): Promise<Result> {
  const adminId = await getSuperAdminId();
  if (!adminId) return fail(DENIED);
  const amount = Math.round(Number(v.amount) * 100) / 100;
  if (!Number.isFinite(amount) || amount <= 0 || amount > 999_999_999) return fail("Enter an amount greater than zero.");
  if (!Object.hasOwn(FIRM_PAYMENT_METHODS, v.method ?? "")) return fail("Choose how it was paid.");
  if (!isDate(v.paidOn) || !isDate(v.until)) return fail("Choose a date");
  if (v.paidOn > pakistanDate()) return fail("The date cannot be in the future.");
  if (v.until < v.paidOn) return fail("The paid-until date cannot be before the payment.");
  const { data: firm } = isId(v.firm ?? "") ? await supabaseAdminClient.from("firms").select("name").eq("id", v.firm).maybeSingle() : { data: null };
  if (!firm) return fail("Firm not found.");
  const { error } = await plansDb.from("firm_payments").insert({
    firm_id: v.firm, firm_name: firm.name, amount, method: v.method, reference: (v.reference ?? "").trim().slice(0, 120) || null,
    paid_on: v.paidOn, covers_until: v.until, recorded_by: adminId,
  });
  if (error) return fail(publicError("Could not save the payment", error));
  await logAdminAction({ action: "admin_payment_added", entityType: "firm", entityId: v.firm, details: { firm: firm.name, amount } });
  return done();
}

export async function deleteFirmPayment(id: string): Promise<Result> {
  if (!(await getSuperAdminId())) return fail(DENIED);
  const { data, error } = await plansDb.from("firm_payments").delete().eq("id", id).select("firm_name, amount");
  if (error) return fail(publicError("Could not delete the payment", error));
  if (!data.length) return fail("This payment was not found.");
  await logAdminAction({ action: "admin_payment_deleted", entityType: "payment", entityId: id, details: { firm: data[0].firm_name, amount: data[0].amount } });
  return done();
}
