"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronRight, Phone, Users } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { SearchInput } from "@/components/ui/search-input";

type ClientListProps = {
  clients: Array<{
    id: string;
    fullName: string;
    type: string;
    organizationName: string | null;
    email: string | null;
    phone: string | null;
    city: string | null;
  }>;
};

export function ClientList({ clients }: ClientListProps) {
  const [query, setQuery] = useState("");

  if (clients.length === 0) {
    return (
      <EmptyState
        icon={<Users />}
        title="No clients yet"
        description="Add your first client to start linking matters, documents and invoices."
      />
    );
  }

  const term = query.trim().toLowerCase();
  const visible = term
    ? clients.filter((client) =>
        [client.fullName, client.organizationName, client.email, client.phone, client.city].some((value) =>
          value?.toLowerCase().includes(term),
        ),
      )
    : clients;

  return (
    <div className="space-y-3">
      <SearchInput value={query} onChange={setQuery} placeholder="Search name, phone, city" />
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {visible.length} {visible.length === 1 ? "client" : "clients"}
      </p>

      {visible.length === 0 ? (
        <EmptyState icon={<Users />} title="No match" description="Try a different name, phone number or city." />
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
          {visible.map((client) => (
            <li key={client.id} className="flex items-center">
              <Link
                href={`/clients/${client.id}`}
                className="flex min-w-0 flex-1 items-center gap-3 px-4 py-3.5 hover:bg-muted"
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{client.fullName}</span>
                  <span className="block truncate text-sm text-muted-foreground">
                    {[
                      client.type === "organization" ? (client.organizationName ?? "Organization") : null,
                      client.city,
                      client.phone ?? client.email,
                    ]
                      .filter(Boolean)
                      .join(" · ") || "No contact details"}
                  </span>
                </span>
                <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden />
              </Link>
              {client.phone ? (
                <a
                  href={`tel:${client.phone.replace(/[^+\d]/g, "")}`}
                  className="flex h-12 w-12 shrink-0 items-center justify-center text-primary hover:bg-muted"
                  aria-label={`Call ${client.fullName}`}
                >
                  <Phone className="h-5 w-5" />
                </a>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
