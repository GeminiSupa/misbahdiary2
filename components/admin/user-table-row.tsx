"use client";

import { BadgeCheck } from "lucide-react";

type UserTableRowProps = {
  id: string;
  full_name: string | null;
  email: string | null;
  role: string | null;
  firm_id: string | null;
  firm_name: string | null;
  is_firm_owner: boolean;
  subscription_status: string | null;
  subscription_ends_at: string | null;
  trial_ends_at: string | null;
};

export function UserTableRow({
  full_name,
  email,
  role,
  firm_name,
  is_firm_owner,
}: UserTableRowProps) {
  return (
    <tr className="border-b hover:bg-muted/50">
      <td className="py-3 px-4">
        <span className="font-medium">{full_name || "—"}</span>
        {is_firm_owner && (
          <span className="ml-2 text-xs bg-primary/10 text-primary px-1.5 py-0.5 rounded">
            Owner
          </span>
        )}
      </td>
      <td className="py-3 px-4 text-muted-foreground">{email || "—"}</td>
      <td className="py-3 px-4 capitalize">{role?.replace("_", " ") || "—"}</td>
      <td className="py-3 px-4">{firm_name || "—"}</td>
      <td className="py-3 px-4">
        {is_firm_owner ? (
          <span className="flex items-center gap-1.5">
            <BadgeCheck className="h-4 w-4 shrink-0 text-green-600" />
            Free access
          </span>
        ) : (
          <span className="text-muted-foreground">—</span>
        )}
      </td>
    </tr>
  );
}
