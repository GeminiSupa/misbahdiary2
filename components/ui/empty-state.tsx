import type { ReactNode } from "react";
import { useT } from "#i18n";

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  const t = useT();
  return (
    <div className="sap-subtle flex flex-col items-center py-10">
      {icon ? <div className="mb-3 text-muted-foreground [&_svg]:h-7 [&_svg]:w-7">{icon}</div> : null}
      <p className="font-semibold text-foreground">{t(title)}</p>
      {description ? <p className="mt-1 max-w-sm text-sm text-muted-foreground">{t(description)}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
