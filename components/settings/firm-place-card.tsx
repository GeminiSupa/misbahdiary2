"use client";

import { updateFirmPlace } from "@/app/[locale]/(app)/settings/actions";
import { FormSheet } from "@/components/office/form-sheet";
import { Card } from "@/components/office/section";
import { COUNTRIES, US_ZONES, countryName } from "@/lib/immigration/countries";
import { formatDateTime } from "@/lib/time";
import { useFirmPlace } from "#firm-place";
import { useT } from "#i18n";

export function FirmPlaceCard({ canEdit }: { canEdit: boolean }) {
  const t = useT();
  const { country, currency, zone } = useFirmPlace();
  return (
    <Card
      title="Where you practise"
      note="Court times, reminders and invoices follow this."
      action={canEdit ? (
        <FormSheet
          key={country + zone}
          trigger="Change"
          size="sm"
          title="Where you practise"
          intro="The country can change until you make your first invoice."
          action={updateFirmPlace}
          fields={[
            { name: "country", label: "Country", type: "select", defaultValue: country, options: COUNTRIES.map((option) => ({ value: option.code, label: option.name })) },
            { name: "zone", label: "Time zone", type: "select", defaultValue: US_ZONES.some(([name]) => name === zone) ? zone : US_ZONES[0][0], options: US_ZONES.map(([value, label]) => ({ value, label })), when: { field: "country", is: ["US"] } },
          ]}
        />
      ) : null}
    >
      <p>{t(countryName(country))}{t(", ")}{currency}{t(", ")}<bdi suppressHydrationWarning>{t.date(formatDateTime(new Date(), zone))}</bdi></p>
    </Card>
  );
}
