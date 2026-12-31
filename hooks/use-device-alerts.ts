"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import { useLocale } from "#i18n";

/**
 * loading: not known yet. none: this browser cannot do it. install: an iPhone, which needs the
 * site on its home screen first. blocked: the person said no earlier, so only they can change it.
 */
export type AlertState = "loading" | "none" | "install" | "blocked" | "off" | "on";

/** The Android app's side of the talk: android/app/src/main/java/com/vakeeldiary/app/Alerts.kt */
type Bridge = { postMessage(text: string): void; addEventListener(type: "message", listener: (event: MessageEvent<string>) => void): void; removeEventListener(type: "message", listener: (event: MessageEvent<string>) => void): void };
type AppAnswer = { state: "on" | "off" | "blocked"; token?: string };

const KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim();
const CHECKED = "alerts-checked";
const bridge = () => (window as unknown as { VakeelDiaryAlerts?: Bridge }).VakeelDiaryAlerts;

function askApp(app: Bridge, question: "status" | "on" | "off") {
  return new Promise<AppAnswer>((resolve, reject) => {
    // "on" waits for the person to answer Android's question.
    const timer = setTimeout(() => finish(() => reject(new Error("No answer from the app"))), question === "on" ? 120_000 : 5_000);
    const listen = (event: MessageEvent<string>) => finish(() => resolve(JSON.parse(event.data) as AppAnswer));
    const finish = (then: () => void) => {
      clearTimeout(timer);
      app.removeEventListener("message", listen);
      then();
    };
    app.addEventListener("message", listen);
    app.postMessage(question);
  });
}

const call = (method: "POST" | "DELETE", body: object) =>
  fetch("/api/devices", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).then((response) => {
    if (!response.ok) throw new Error(`Devices: ${response.status}`);
  });

const canPush = () => Boolean(KEY) && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
const subscription = async () => (await navigator.serviceWorker.getRegistration("/"))?.pushManager.getSubscription() ?? null;

function saveBrowser(found: PushSubscription, locale: Locale) {
  const { endpoint, keys } = found.toJSON();
  return call("POST", { kind: "web", endpoint, p256dh: keys?.p256dh, auth: keys?.auth, locale });
}

async function readState(locale: Locale): Promise<AlertState> {
  const app = bridge();
  // Once per visit, the server hears that this device still belongs to the person signed in.
  const first = !sessionStorage.getItem(CHECKED);
  const saved = () => sessionStorage.setItem(CHECKED, "1");
  if (app) {
    const { state, token } = await askApp(app, "status");
    if (state === "on" && token && first) await call("POST", { kind: "android", token, locale }).then(saved);
    return state;
  }
  if (!canPush()) {
    const iphone = /iPhone|iPad/.test(navigator.userAgent) && !window.matchMedia("(display-mode: standalone)").matches;
    return iphone && KEY ? "install" : "none";
  }
  if (Notification.permission === "denied") return "blocked";
  const found = await subscription();
  if (!found || Notification.permission !== "granted") return "off";
  if (first) await saveBrowser(found, locale).then(saved);
  return "on";
}

async function turnOn(locale: Locale): Promise<AlertState> {
  const app = bridge();
  if (app) {
    const { state, token } = await askApp(app, "on");
    if (state !== "on" || !token) return state;
    try {
      await call("POST", { kind: "android", token, locale });
    } catch (problem) {
      await askApp(app, "off");
      throw problem;
    }
    return "on";
  }
  const permission = await Notification.requestPermission();
  if (permission !== "granted") return permission === "denied" ? "blocked" : "off";
  await navigator.serviceWorker.register("/sw.js");
  const { pushManager } = await navigator.serviceWorker.ready;
  const found = (await pushManager.getSubscription()) ?? (await pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: KEY }));
  await saveBrowser(found, locale);
  return "on";
}

/** Also used when signing out, so the next person at this device does not get someone else's alerts. */
export async function turnOffAlerts() {
  sessionStorage.removeItem(CHECKED);
  const app = bridge();
  if (app) {
    const { token } = await askApp(app, "off");
    if (token) await call("DELETE", { token });
    return;
  }
  if (!canPush()) return;
  const found = await subscription();
  if (!found) return;
  // The server first: once the browser has forgotten the address, nobody can name it any more.
  await call("DELETE", { endpoint: found.endpoint }).finally(() => found.unsubscribe());
}

export function useDeviceAlerts() {
  const locale = useLocale();
  const [state, setState] = useState<AlertState>("loading");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let live = true;
    readState(locale).catch(() => "off" as const).then((found) => live && setState(found));
    return () => {
      live = false;
    };
  }, [locale]);

  const run = async (work: () => Promise<AlertState>) => {
    setBusy(true);
    setFailed(false);
    try {
      setState(await work());
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  return {
    state, busy, failed,
    turnOn: () => run(() => turnOn(locale)),
    turnOff: () => run(async () => {
      await turnOffAlerts();
      return "off";
    }),
  };
}
