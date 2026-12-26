# Environment Variables Setup Guide

## Required Supabase Environment Variables

Your `.env.local` file needs these variables for the app to work:

### 1. **NEXT_PUBLIC_SUPABASE_URL**
- **Format**: `https://[project-id].supabase.co`
- **Your Project ID**: `xsdqwbcpvdreawkyvpnk`
- **Your URL should be**: `https://xsdqwbcpvdreawkyvpnk.supabase.co`

### 2. **NEXT_PUBLIC_SUPABASE_ANON_KEY**
- This is your Supabase **anon/public** key (NOT the service_role key)
- Get it from: Supabase Dashboard → Settings → API → Project API keys → `anon` `public`

### 3. **SUPABASE_SERVICE_ROLE_KEY** (Optional, for admin operations)
- This is your Supabase **service_role** key
- Get it from: Supabase Dashboard → Settings → API → Project API keys → `service_role` `secret`
- ⚠️ **Keep this secret!** Never expose it in client-side code.

## How to Get Your Supabase Keys

1. Go to: **https://app.supabase.com**
2. Select your project (ID: `xsdqwbcpvdreawkyvpnk`)
3. Navigate to: **Settings** → **API**
4. Copy the following:
   - **Project URL** → Use for `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** key → Use for `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role secret** key → Use for `SUPABASE_SERVICE_ROLE_KEY` (optional)

## Example .env.local File

Create or update your `.env.local` file in the project root:

```bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://xsdqwbcpvdreawkyvpnk.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here

# Optional: Project ID (for reference)
SUPABASE_PROJECT_ID=xsdqwbcpvdreawkyvpnk
```

## Resend (required for signup and account emails)

To send account and workspace emails, add:

- **RESEND_API_KEY** – Your Resend API key.
- **RESEND_FROM_EMAIL** – Sender email on a verified Resend domain.

Both variables are required in production. Signup creates and sends its confirmation link through Resend so it does not depend on Supabase's restricted built-in SMTP service. `RESEND_FROM_EMAIL` must use a sender/domain verified in Resend (for example `Lawyer Diary <accounts@vakeeldiary.com>`).

Also set `NEXT_PUBLIC_SITE_URL=https://www.vakeeldiary.com` so confirmation links always return to the production site.

## Cloudflare Turnstile (CAPTCHA, strongly recommended in production)

Protects the signup and contact forms from bots and email-bombing.

- **NEXT_PUBLIC_TURNSTILE_SITE_KEY** – Turnstile site key (shown in the browser).
- **TURNSTILE_SECRET_KEY** – Turnstile secret key (server only).

Create a widget at Cloudflare Dashboard → Turnstile → Add widget, and add your
production domain plus `localhost`. When both values are blank the CAPTCHA is
skipped (handy for local development) and a warning is logged in production.

## Articles from UX4U (optional)

- **CONTENT_API_KEY**: lets the UX4U dashboard publish articles on this blog. 32 characters or more, the same
  value as `VAKEELDIARY_CONTENT_KEY` in UX4U. It opens nothing but those articles.

Run `supabase/migrations/20261229_ux4u_articles.sql` in Supabase first.

## Database security migration

`supabase/migrations/20261202_security_hardening.sql` must be applied to the
live database (Supabase → SQL Editor → paste → Run, or `npm run supabase:apply`
with `SUPABASE_DB_URL` set). It locks down profile roles, client-portal access
and team permissions, and adds the shared rate-limit table used by signup,
contact and portal-link emails.

## Important Notes

- **NEXT_PUBLIC_** prefix is required for variables used in client-side code
- Never commit `.env.local` to git (it should be in `.gitignore`)
- Restart your dev server after adding/changing environment variables
- For Vercel deployment, add these same variables in Vercel Dashboard → Settings → Environment Variables

## Netlify deployment

`netlify.toml` holds the build settings, so nothing needs typing in the build form.

1. Netlify → **Add new site → Import an existing project** → pick this repository.
2. **Site configuration → Environment variables**: add
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
   - `RESEND_API_KEY`, `RESEND_FROM_EMAIL`
   - `NEXT_PUBLIC_SITE_URL`: your own domain, for example `https://www.vakeeldiary.com`. Leave it out to use the `*.netlify.app` address.
   - `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` (recommended)
   - `OPENAI_API_KEY`, `GROQ_API_KEY`, `GEMINI_API_KEY` (only for the AI features)
3. Supabase → **Authentication → URL Configuration**: set the Site URL to the same address and add
   `https://<your-site>.netlify.app/auth/callback` (and your own domain's `/auth/callback`) to Redirect URLs.
   Google sign-in and email links fail until this is done.
4. Turnstile: add the Netlify address to the widget's allowed domains.
5. Deploy. After changing any `NEXT_PUBLIC_` variable, deploy again: they are fixed at build time.

## After Adding Variables

1. Save the `.env.local` file
2. Restart your development server:
   ```bash
   npm run dev
   ```
3. The warnings should disappear and sign-in should work!
