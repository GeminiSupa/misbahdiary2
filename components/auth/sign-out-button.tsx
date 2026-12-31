"use client";

import { useState, type ComponentProps } from "react";
import { useRouter } from "next/navigation";
import { Loader2, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSupabase } from "@/components/providers/supabase-provider";
import { turnOffAlerts } from "@/hooks/use-device-alerts";
import { cn } from "@/lib/utils";
import { useT } from "#i18n";

type SignOutButtonProps = {
  variant?: ComponentProps<typeof Button>["variant"];
  size?: ComponentProps<typeof Button>["size"];
  className?: string;
  /** In sidebar: show only icon, no label text. */
  collapseLabelInSidebar?: boolean;
};

export function SignOutButton({
  variant = "secondary",
  size = "default",
  className,
  collapseLabelInSidebar = false,
}: SignOutButtonProps) {
  const t = useT();
  const router = useRouter();
  const { supabase } = useSupabase();
  const [isLoading, setIsLoading] = useState(false);

  const handleSignOut = async () => {
    if (!supabase) {
      router.replace("/sign-in");
      router.refresh();
      return;
    }
    setIsLoading(true);
    // A device that cannot be reached must not keep someone signed in.
    await turnOffAlerts().catch(() => undefined);
    await supabase.auth.signOut();
    setIsLoading(false);
    router.replace("/sign-in");
    router.refresh();
  };

  const isIconOnly = size === "icon" || size === "icon-sm" || collapseLabelInSidebar;

  return (
    <Button
      variant={variant}
      size={size}
      className={cn("min-h-[44px] sm:min-h-[40px]", className)}
      onClick={handleSignOut}
      disabled={isLoading}
      aria-label={t("Sign out")}
      title={t("Sign out")}
    >
      {isLoading ? (<Loader2 className={cn("animate-spin shrink-0", isIconOnly ? "h-4 w-4" : "h-4 w-4")} />) : (<LogOut className={cn("shrink-0", isIconOnly ? "h-4 w-4" : "h-4 w-4")} />)}
      {!isIconOnly && <span className="whitespace-nowrap">{t("Sign out")}</span>}
    </Button>
  );
}


