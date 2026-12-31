import { formatMoney } from "@/lib/money";
import { PAKISTAN_ZONE } from "@/lib/time";

/** Where a firm works. It decides the time zone and the currency. */
export type FirmPlace = { country: string; currency: string; zone: string };
export const IN_PAKISTAN: FirmPlace = { country: "PK", currency: "PKR", zone: PAKISTAN_ZONE };

export const withMoney = ({ country, currency, zone }: FirmPlace) => ({
  country,
  currency,
  zone,
  money: (amount: number) => formatMoney(amount, currency),
  /** For text that names the currency: "Amount (PKR)" becomes "Amount (USD)". */
  inCurrency: (text: string) => (currency === "PKR" ? text : text.replaceAll("PKR", currency)),
});
