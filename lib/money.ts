/** Amount with its currency code: "PKR 12,500", "USD 1,250.50". The code is clearer than a sign that several countries share. */
export const formatMoney = (amount: number, currency = "PKR") =>
  `${amount < 0 ? "-" : ""}${currency} ${Math.abs(amount).toLocaleString(currency === "PKR" ? "en-PK" : "en-US", { maximumFractionDigits: 2 })}`;
export const pkr = (amount: number) => formatMoney(amount);
