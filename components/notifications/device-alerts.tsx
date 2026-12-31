"use client";

import { BellRing, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDeviceAlerts, type AlertState } from "@/hooks/use-device-alerts";
import { useT } from "#i18n";

const TEXT: Record<Exclude<AlertState, "loading">, string> = {
  none: "This browser cannot show alerts. Use the Android app, or Chrome, Edge, Firefox or Safari.",
  install: "On an iPhone, first add Lawyer Diary to your home screen: tap Share, then Add to Home Screen. Open it from there and turn alerts on.",
  blocked: "Alerts are blocked for Lawyer Diary. Allow notifications in the settings of your phone or browser, then come back.",
  off: "Get hearings, deadlines and messages on this device, also when Lawyer Diary is closed.",
  on: "Alerts are on for this device. They never show names or case details on the lock screen.",
};

/** In settings: always there. */
export function DeviceAlertsCard() {
  const t = useT();
  const { state, busy, failed, turnOn, turnOff } = useDeviceAlerts();
  if (state === "loading") return null;
  return (
    <section className="space-y-3 rounded-xl border border-border bg-card p-4 shadow-sm sm:p-6">
      <h2 className="text-base font-semibold sm:text-lg">{t("Alerts on this device")}</h2>
      <p className="text-sm text-muted-foreground">{t(TEXT[state])}</p>
      {state === "off" ? <Button onClick={turnOn} disabled={busy}>{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <BellRing className="h-4 w-4" />}{t("Turn on alerts")}</Button> : null}
      {state === "on" ? <Button variant="outline" onClick={turnOff} disabled={busy}>{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}{t("Turn off alerts")}</Button> : null}
      {failed ? <p role="alert" className="text-sm text-destructive">{t("That did not work. Check your connection and try again.")}</p> : null}
    </section>
  );
}

/** Inside the bell: only while there is something to turn on. */
export function DeviceAlertsHint() {
  const t = useT();
  const { state, busy, failed, turnOn } = useDeviceAlerts();
  if (state !== "off" && state !== "install") return null;
  return (
    <div className="mt-3 space-y-2 rounded-xl bg-muted p-3 text-sm">
      <p>{t(TEXT[state])}</p>
      {state === "off" ? <Button size="sm" onClick={turnOn} disabled={busy}>{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <BellRing className="h-4 w-4" />}{t("Turn on alerts")}</Button> : null}
      {failed ? <p role="alert" className="text-destructive">{t("That did not work. Check your connection and try again.")}</p> : null}
    </div>
  );
}
