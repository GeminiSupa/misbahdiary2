export const pkr = (amount: number) =>
  `${amount < 0 ? "-" : ""}PKR ${Math.abs(amount).toLocaleString("en-PK", { maximumFractionDigits: 2 })}`;
