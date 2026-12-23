import Link from "next/link";
import { LogoTile } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-background px-4 text-center">
      <LogoTile className="h-14 w-14" />
      <h1 className="text-2xl font-bold tracking-tight">Page not found</h1>
      <p className="text-muted-foreground">This page has moved or never existed.</p>
      <Button asChild className="mt-2">
        <Link href="/">Go to the home page</Link>
      </Button>
    </main>
  );
}
