import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";

export const metadata: Metadata = {
  title: "Client portal login",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function ClientLoginLayout({ children }: { children: React.ReactNode }) {
  return <AuthShell subtitle="Client portal">{children}</AuthShell>;
}
