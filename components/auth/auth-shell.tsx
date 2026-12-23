import Link from "next/link";
import { LogoTile } from "@/components/brand/logo";
import { cn } from "@/lib/utils";

/** Navy page with the logo above one card. Used by sign in, sign up, invitations and setup. */
export function AuthShell({
  children,
  subtitle,
  wide = false,
}: {
  children: React.ReactNode;
  subtitle?: string;
  wide?: boolean;
}) {
  return (
    <div className="flex min-h-dvh flex-col bg-brand-navy px-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-[calc(1.5rem+env(safe-area-inset-top))] sm:justify-center sm:py-12">
      <div className={cn("mx-auto w-full", wide ? "max-w-xl" : "max-w-md")}>
        <Link href="/" className="mb-6 flex items-center justify-center gap-3 text-white">
          <LogoTile className="h-12 w-12" />
          <span>
            <span className="block text-lg font-bold leading-tight">Lawyer Diary</span>
            {subtitle ? <span className="block text-sm text-white/75">{subtitle}</span> : null}
          </span>
        </Link>
        <main className="rounded-2xl bg-card p-5 text-card-foreground sm:p-8">{children}</main>
        <nav className="mt-4 flex justify-center gap-6 text-sm text-white/75" aria-label="Legal">
          <Link href="/privacy" className="py-2 hover:text-white">
            Privacy
          </Link>
          <Link href="/terms" className="py-2 hover:text-white">
            Terms
          </Link>
        </nav>
      </div>
    </div>
  );
}
