import {
  Activity,
  Banknote,
  BookOpen,
  BookText,
  Briefcase,
  CalendarDays,
  Calculator,
  Globe2,
  IdCard,
  Inbox,
  LayoutDashboard,
  ListChecks,
  MessageCircle,
  MessageSquare,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";

export type NavItem = { href: string; label: string; icon: LucideIcon };

/** One list for the desktop sidebar and the mobile tab bar, so they never drift apart. */
export const mainNav: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/cases", label: "Cases", icon: Briefcase },
  { href: "/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/clients", label: "Clients", icon: Users },
];

export const workNav: NavItem[] = [
  { href: "/immigration", label: "Immigration", icon: Globe2 },
  { href: "/billing", label: "Billing", icon: Banknote },
  { href: "/accounts", label: "Accounts", icon: BookText },
  { href: "/payroll", label: "Payroll", icon: Wallet },
  { href: "/tasks", label: "Tasks", icon: ListChecks },
  { href: "/messages", label: "Messages", icon: MessageSquare },
  { href: "/ai-assistant", label: "AI Assistant", icon: Sparkles },
  { href: "/search", label: "Search", icon: Search },
  { href: "/my-listing", label: "Public Listing", icon: IdCard },
  { href: "/enquiries", label: "Client Enquiries", icon: Inbox },
  { href: "/activity", label: "Activity", icon: Activity },
];

export const supportNav: NavItem[] = [
  { href: "/zakat-calculator", label: "Zakat Calculator", icon: Calculator },
  { href: "/user-manual", label: "User Manual", icon: BookOpen },
  { href: "/contact", label: "Contact", icon: MessageCircle },
  { href: "/settings", label: "Settings", icon: Settings },
];

/** Shown to super admins only. The pages check again on the server. */
export const adminNav: NavItem[] = [{ href: "/admin", label: "Super Admin", icon: ShieldCheck }];

export function isNavActive(pathname: string, href: string) {
  return pathname === href || (href !== "/dashboard" && pathname.startsWith(`${href}/`));
}
