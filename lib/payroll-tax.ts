/** Income tax on salary for July 2026 to June 2027: Finance Act 2026, First Schedule, Part I, Division I. */
export const SALARY_TAX_FROM = "2026-07-01";
export const SALARY_TAX_UNTIL = "2027-06-30";

const SLABS = [
  { above: 7_000_000, fixed: 1_424_000, rate: 0.35 },
  { above: 5_600_000, fixed: 976_000, rate: 0.32 },
  { above: 4_100_000, fixed: 541_000, rate: 0.29 },
  { above: 3_200_000, fixed: 316_000, rate: 0.25 },
  { above: 2_200_000, fixed: 116_000, rate: 0.2 },
  { above: 1_200_000, fixed: 6_000, rate: 0.11 },
  { above: 600_000, fixed: 0, rate: 0.01 },
];

/** Tax for one month when the same pay continues all year. Whole rupees. */
export function monthlySalaryTax(monthlyPay: number) {
  const year = monthlyPay * 12;
  const slab = SLABS.find(({ above }) => year > above);
  return slab ? Math.round((slab.fixed + (year - slab.above) * slab.rate) / 12) : 0;
}
