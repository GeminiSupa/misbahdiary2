"use client";

import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { openImmigrationCase } from "@/app/[locale]/(app)/immigration/actions";
import { FormSheet, type Option } from "@/components/office/form-sheet";
import { ROUTES } from "@/lib/immigration/case-options";
import { ABROAD } from "@/lib/immigration/countries";
import { WORLD_LANGUAGES } from "@/lib/immigration/licences";

const options = (values: readonly string[]) => values.map((value) => ({ value, label: value }));
export type CaseStart = { name?: string; email?: string; phone?: string; country?: string; route?: string; language?: string; detained?: boolean; safeContact?: string };

/** Client, case and first details in one form. */
export function NewImmigrationCase({ clients, start = {}, enquiryId = null, trigger = "New immigration case" }: { clients: Option[]; start?: CaseStart; enquiryId?: string | null; trigger?: string }) {
  const router = useRouter();
  const isNew = { field: "client", is: ["new"] };
  return (
    <FormSheet
      trigger={trigger}
      icon={<Plus />}
      variant="default"
      title="New immigration case"
      submit="Open the case"
      action={async (values) => {
        const result = await openImmigrationCase(enquiryId, values);
        if (result.success && result.matterId) router.push(`/cases/${result.matterId}`);
        return result;
      }}
      fields={[
        { name: "client", label: "Client", type: "select", options: [{ value: "new", label: "New client" }, ...clients] },
        { name: "name", label: "Full name", maxLength: 120, defaultValue: start.name, when: isNew },
        { name: "phone", label: "Phone", type: "tel", optional: true, maxLength: 25, defaultValue: start.phone, when: isNew },
        { name: "email", label: "Email", type: "email", optional: true, defaultValue: start.email, when: isNew },
        { name: "country", label: "Country of the case", type: "select", defaultValue: start.country, options: ABROAD.map((c) => ({ value: c.code, label: c.name })) },
        { name: "route", label: "Kind of case", type: "select", defaultValue: start.route, options: options(ROUTES) },
        { name: "nationality", label: "Nationality", optional: true, maxLength: 80 },
        { name: "arrived_on", label: "Last arrival in the country", type: "date", optional: true, hint: "Some time limits are counted from this day." },
        { name: "language", label: "Best language", type: "select", optional: true, defaultValue: start.language, options: options(WORLD_LANGUAGES) },
        { name: "interpreter_needed", label: "Needs an interpreter", type: "checkbox", optional: true },
        { name: "detained", label: "In detention now", type: "checkbox", optional: true, defaultValue: start.detained ? "yes" : "" },
        { name: "safe_contact", label: "Safe way to contact them", optional: true, maxLength: 300, defaultValue: start.safeContact },
        { name: "papers", label: "Add the usual list of papers", type: "checkbox", optional: true, defaultValue: "yes" },
      ]}
    />
  );
}
