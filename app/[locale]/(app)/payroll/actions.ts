"use server";

import { revalidatePath } from "next/cache";
import { monthlySalaryTax } from "@/lib/payroll-tax";
import { fail, getMember, money, officeError, type Result, type Values } from "@/lib/server/office";
import { whyMyFeatureOff } from "@/lib/server/firm-access";

export async function saveEmployee(id: string | null, v: Values): Promise<Result> {
  const off = await whyMyFeatureOff("payroll");
  if (off) return fail(off);
  const { db, firmId, isPrincipal } = await getMember();
  if (!isPrincipal) return fail("Only the firm owner or a principal partner can do this.");
  const salary = money(v.salary), allowances = money(v.allowances), eobiEmployee = money(v.eobiEmployee), eobiEmployer = money(v.eobiEmployer);
  const tax = v.tax === "" ? monthlySalaryTax((salary ?? 0) + (allowances ?? 0)) : money(v.tax);
  if (!v.name?.trim()) return fail("Enter a name.");
  if (!salary) return fail("Enter an amount greater than zero.");
  if (allowances === null || tax === null || eobiEmployee === null || eobiEmployer === null) return fail("Enter a number");
  if (tax + eobiEmployee > salary + allowances) return fail("Deductions cannot be more than the salary.");
  const row = {
    firm_id: firmId, name: v.name.trim().slice(0, 120), designation: v.designation?.trim().slice(0, 80) || null, office_id: v.office || null,
    salary, allowances, income_tax: tax, eobi_employee: eobiEmployee, eobi_employer: eobiEmployer,
  };
  const { error } = id ? await db.from("payroll_employees").update(row).eq("id", id).eq("firm_id", firmId) : await db.from("payroll_employees").insert(row);
  if (error) return officeError("Could not save the employee", error);
  revalidatePath("/payroll");
  return { success: true };
}

export async function setEmployeeActive(id: string, active: boolean): Promise<Result> {
  const off = await whyMyFeatureOff("payroll");
  if (off) return fail(off);
  const { db, firmId } = await getMember();
  const { error } = await db.from("payroll_employees").update({ active }).eq("id", id).eq("firm_id", firmId);
  if (error) return officeError("Could not save the employee", error);
  revalidatePath("/payroll");
  return { success: true };
}

export type SlipInput = { employee: string; bonus: string; deduction: string };

export async function paySalaries(month: string, paidOn: string, account: string, slips: SlipInput[]): Promise<Result> {
  const off = await whyMyFeatureOff("payroll");
  if (off) return fail(off);
  const { db, firmId } = await getMember();
  if (!/^\d{4}-\d{2}$/.test(month)) return fail("Choose a month.");
  if (!slips.length) return fail("Choose at least one person to pay.");
  const { data: employees, error: readError } = await db.from("payroll_employees")
    .select("id, salary, allowances, income_tax, eobi_employee, eobi_employer").eq("firm_id", firmId).eq("active", true).in("id", slips.map((s) => s.employee));
  if (readError) return officeError("Could not pay the salaries", readError);
  const rows = [];
  for (const slip of slips) {
    const employee = employees?.find((e) => e.id === slip.employee);
    const bonus = money(slip.bonus), deduction = money(slip.deduction);
    if (!employee) return fail("Someone in this list changed. Reload the page.");
    if (bonus === null || deduction === null) return fail("Enter a number");
    const { id, ...pay } = employee;
    rows.push({ employee: id, ...pay, bonus, deduction });
  }
  const { error } = await db.rpc("payroll_pay", { p_month: `${month}-01`, p_paid_on: paidOn, p_account: account, p_slips: rows });
  if (error) return officeError("Could not pay the salaries", error);
  revalidatePath("/", "layout");
  return { success: true };
}

export async function cancelSalaries(run: string): Promise<Result> {
  const { db } = await getMember();
  const { error } = await db.rpc("payroll_cancel", { p_run: run });
  if (error) return officeError("Could not cancel the salaries", error);
  revalidatePath("/", "layout");
  return { success: true };
}
