-- More cities per lawyer, listings without a licence badge, and messages from
-- clients (2026-12-26). Safe to run more than once. Run AFTER
-- 20261224_lawyer_listings.sql. Changes no existing data.

-- 1. Other cities where the lawyer practises. "cities" is every city together,
--    kept by the database, so one search covers them all.
alter table public.lawyer_listings
  add column if not exists other_cities text[] not null default '{}';
alter table public.lawyer_listings drop constraint if exists other_cities_limit;
alter table public.lawyer_listings add constraint other_cities_limit check (cardinality(other_cities) <= 5);
alter table public.lawyer_listings
  add column if not exists cities text[] generated always as (array_prepend(city, other_cities)) stored;

-- 2. A listing may now be public before its licence is checked. It shows no
--    badge: the badge depends only on licence_checked_at.
alter table public.lawyer_listings drop constraint if exists approved_listing_was_checked;

-- Only a checked listing owns its licence number. Otherwise an impostor
-- without a badge could keep the real advocate out.
drop index if exists public.lawyer_listings_live_licence_idx;
create unique index lawyer_listings_live_licence_idx
  on public.lawyer_listings (
    bar_council,
    upper(regexp_replace(licence_number, '[^A-Za-z0-9]', '', 'g'))
  )
  where status = 'approved' and licence_checked_at is not null;

-- 3. Conversations a client starts from a lawyer's public page.
create table if not exists public.listing_enquiries (
  id uuid primary key default gen_random_uuid(),
  lawyer_id uuid not null references public.profiles(id) on delete cascade,
  lawyer_name text not null,
  client_name text not null check (char_length(client_name) between 2 and 100),
  client_email text check (char_length(client_email) <= 254),
  client_phone text check (client_phone ~ '^\+[1-9][0-9]{7,14}$'),
  client_location text check (char_length(client_location) <= 100),
  -- The client's private link. Whoever has it can read the conversation.
  access_token text not null unique check (char_length(access_token) >= 40),
  last_message_at timestamptz not null default now(),
  lawyer_read_at timestamptz,
  created_at timestamptz not null default now(),
  constraint client_can_be_reached check (client_email is not null or client_phone is not null)
);
create index if not exists listing_enquiries_lawyer_idx
  on public.listing_enquiries (lawyer_id, last_message_at desc);
create index if not exists listing_enquiries_email_idx on public.listing_enquiries (client_email);

create table if not exists public.listing_enquiry_messages (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid not null references public.listing_enquiries(id) on delete cascade,
  sender text not null check (sender in ('client', 'lawyer')),
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index if not exists listing_enquiry_messages_idx
  on public.listing_enquiry_messages (enquiry_id, created_at);

-- No policies on purpose: only server code reads or writes these.
alter table public.listing_enquiries enable row level security;
alter table public.listing_enquiry_messages enable row level security;
revoke all on public.listing_enquiries, public.listing_enquiry_messages from public, anon, authenticated;
grant all on public.listing_enquiries, public.listing_enquiry_messages to service_role;
