"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { useT } from "#i18n";

export function ThemeToggle() {
  const t = useT();
  const { setTheme, resolvedTheme } = useTheme();

  // Both icons render and CSS picks one, so the server and client markup match.
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      aria-label={t("Switch between light and dark theme")}
    >
      <Sun className="dark:hidden" />
      <Moon className="hidden dark:block" />
    </Button>
  );
}
