"use client";

import * as React from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useT } from "#i18n";

type FloatingActionButtonProps = {
  onClick?: () => void;
  href?: string;
  label?: string;
  icon?: React.ReactNode;
  className?: string;
};

export function FloatingActionButton({
  onClick,
  href,
  label = "New",
  icon = <Plus className="h-6 w-6" />,
  className,
}: FloatingActionButtonProps) {
  const t = useT();
  const button = (
    <Button
      variant="brand"
      size="icon-lg"
      onClick={onClick}
      className={cn("fixed bottom-24 end-4 z-40 rounded-full shadow-lg lg:hidden", className)}
      aria-label={t(label)}
    >
      {icon}
    </Button>
  );

  if (href) {
    return (
      <a href={href} className="lg:hidden">
        {button}
      </a>
    );
  }

  return button;
}
