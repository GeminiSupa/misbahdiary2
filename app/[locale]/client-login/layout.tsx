import { AuthShell } from "@/components/auth/auth-shell";
import { useT } from "#i18n";
import { pageMetadata } from "@/lib/i18n/metadata";

export const generateMetadata = pageMetadata({
  title: "Client portal login",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
});

export default function ClientLoginLayout({ children }: { children: React.ReactNode }) {
  const t = useT();
  return <AuthShell subtitle={t("Client portal")}>{children}</AuthShell>;
}
