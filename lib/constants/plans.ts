/** Parts of the app a super admin can switch off for a plan or a firm. Everything else is always on. */
export const FEATURES = {
  tasks: { label: "Tasks", href: "/tasks" },
  messages: { label: "Team messages", href: "/messages" },
  accounts: { label: "Accounts", href: "/accounts" },
  payroll: { label: "Payroll", href: "/payroll" },
  ai: { label: "AI Assistant", href: "/ai-assistant" },
  portal: { label: "Client portal", href: null },
  signing: { label: "Online signing", href: null },
  payment_links: { label: "Payment links", href: null },
} as const;
export type Feature = keyof typeof FEATURES;
export const FEATURE_KEYS = Object.keys(FEATURES) as Feature[];

export const FIRM_PAYMENT_METHODS = {
  bank: "Bank transfer",
  raast: "Raast",
  easypaisa: "Easypaisa",
  jazzcash: "JazzCash",
  cash: "Cash",
  card: "Card",
  other: "Other",
} as const;
export type FirmPaymentMethod = keyof typeof FIRM_PAYMENT_METHODS;

export type Plan = {
  id: string;
  name: string;
  price_monthly: number;
  /** 0 means no limit. */
  max_users: number;
  max_cases: number;
  max_storage_mb: number;
  features_off: string[];
  is_default: boolean;
};
