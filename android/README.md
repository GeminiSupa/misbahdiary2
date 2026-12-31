# Lawyer Diary for Android

One app with a client side and a lawyer side. It shows www.vakeeldiary.com, so new website features appear in it without a new version.

## Who sees what

The app does not know or store a role. The buttons "I am a client" and "I am a lawyer" only choose which sign-in page opens. After sign-in the website looks up the account and opens the right side, and the server and database check every request. Changing the app therefore gives nobody more access.

Super admin pages do not open in the app.

`SiteRules.kt` decides which addresses open in the app, and `SiteRulesTest.kt` tests it.

## Alerts

People turn alerts on in the bell or under Settings > Notifications. The app then asks `/api/devices/inbox` about every 15 minutes, with a secret made on the phone, and shows what is new. No Google or Firebase account is needed. Android may ask later than that when the phone is saving power, so nobody should rely on an alert alone for a deadline.

The text never contains names or case details. Signing out turns alerts off. Versions before 1.1.0 have no alerts.

In Google Play, answer the data safety questions for a "device or other ID": it is collected to show notifications and is not shared.

## Before you give the app to anyone

Do these in order:

1. Deploy the website. Google sign-in and emailed links only return to the app after this.
2. Run `supabase/migrations/20261230_role_boundaries.sql` on the live database. This closes the role loopholes. Make a backup first.
   To test the rules without touching a real database: `npm install --no-save @electric-sql/pglite`, then `node supabase/tests/role-boundaries.mjs`.
3. In Supabase, under Authentication > URL Configuration, allow `https://www.vakeeldiary.com/auth/callback**`.
4. Sign the app with your own key (below).
5. In Vercel, set `ANDROID_CERT_SHA256` to the SHA-256 fingerprint of that key and deploy again. Emailed links then open in the app. With Google Play, also add the fingerprint from Play Console > App signing, separated by a comma.

## Your own signing key

Without a key, the APK is signed with this computer's test key. That is fine for trying the app. Google Play refuses it, and a phone cannot update from it to the signed version without uninstalling first.

Run this once in the `android` folder. Keep the file and password safe: without them you cannot update the app.

    keytool -genkeypair -v -keystore release.jks -alias lawyerdiary -keyalg RSA -keysize 4096 -validity 10000

Then create `android/keystore.properties` (git ignores it and the key):

    storeFile=release.jks
    storePassword=...
    keyAlias=lawyerdiary
    keyPassword=...

To see the fingerprint:

    keytool -list -v -keystore release.jks -alias lawyerdiary

`keytool` comes with Android Studio, in `jbr\bin`.

## Build

Open this folder in Android Studio, or run:

    ./gradlew testDebugUnitTest lintRelease assembleRelease

The APK is written to `app/build/outputs/apk/release/`. For Google Play, run `./gradlew bundleRelease`.
Raise `versionCode` in `app/build.gradle.kts` for every version you publish.

To test against a website running on this computer, in the emulator:

    ./gradlew installDebug -Psite.url=http://10.0.2.2:3000
