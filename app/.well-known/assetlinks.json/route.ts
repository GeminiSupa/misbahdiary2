import { NextResponse } from "next/server";
import { APP_ID } from "@/lib/app-mode";

export const dynamic = "force-dynamic";

/**
 * Tells Android that our app may open links to this site. ANDROID_CERT_SHA256
 * holds the fingerprint of the key the app is signed with; with Google Play add
 * Play's own fingerprint too, separated by a comma.
 */
export function GET() {
  const fingerprints = (process.env.ANDROID_CERT_SHA256 ?? "")
    .split(",")
    .map((value) => value.trim().toUpperCase())
    .filter((value) => /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/.test(value));
  return NextResponse.json(
    fingerprints.length
      ? [
          {
            relation: ["delegate_permission/common.handle_all_urls"],
            target: { namespace: "android_app", package_name: APP_ID, sha256_cert_fingerprints: fingerprints },
          },
        ]
      : [],
    { headers: { "Cache-Control": "public, max-age=3600" } },
  );
}
