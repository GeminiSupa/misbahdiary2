import { z } from "zod";
import { LOCALES } from "@/lib/i18n/config";

/** The push services of browsers. Our server calls the address, so it may be no other. */
const PUSH_HOSTS = [/^fcm\.googleapis\.com$/, /^(?:[\w-]+\.)*push\.services\.mozilla\.com$/, /^(?:[\w-]+\.)*push\.apple\.com$/, /^(?:[\w-]+\.)*notify\.windows\.com$/];

function isPushAddress(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.port && !url.username && PUSH_HOSTS.some((host) => host.test(url.hostname));
  } catch {
    return false;
  }
}

const endpoint = z.string().max(1000).refine(isPushAddress);
/** 32 random bytes, made by the Android app. */
export const appToken = z.string().regex(/^[A-Za-z0-9_-]{43}$/);

export const deviceSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("web"), endpoint, p256dh: z.string().regex(/^[A-Za-z0-9_-]{80,100}$/), auth: z.string().regex(/^[A-Za-z0-9_-]{16,40}$/), locale: z.enum(LOCALES) }),
  z.object({ kind: z.literal("android"), token: appToken, locale: z.enum(LOCALES) }),
]);
export const deviceIdSchema = z.union([z.object({ endpoint }), z.object({ token: appToken })]);
