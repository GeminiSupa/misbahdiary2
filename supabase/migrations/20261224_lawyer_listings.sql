-- Public lawyer directory (2026-12-24)
--
-- One row per advocate who asks to be listed. Rows hold private details too
-- (licence number, bar card file), so signed-in users and visitors get no
-- direct access at all: every read and write goes through server code, which
-- picks the public columns (see lib/server/lawyer-listings.ts).
--
-- Safe to run more than once. Run AFTER schema.sql.

create table if not exists public.lawyer_listings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  slug text not null unique check (slug ~ '^[a-z0-9-]{3,100}$'),

  -- Shown to the public once approved
  full_name text not null check (char_length(full_name) between 2 and 120),
  enrolled_as text not null,
  bar_council text not null,
  enrolment_year integer not null check (enrolment_year between 1940 and 2100),
  city text not null,
  area text check (char_length(area) <= 80),
  courts text[] not null default '{}' check (cardinality(courts) between 1 and 12),
  practice_areas text[] not null default '{}' check (cardinality(practice_areas) between 1 and 6),
  languages text[] not null default '{}' check (cardinality(languages) between 1 and 8),
  qualifications text check (char_length(qualifications) <= 200),
  public_office text check (char_length(public_office) <= 160),
  phone text not null check (phone ~ '^\+92[0-9]{9,10}$'),
  phone_on_whatsapp boolean not null default false,

  -- Never public
  licence_number text not null check (char_length(licence_number) between 2 and 40),
  card_path text,
  consent_at timestamptz not null,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'changes_requested', 'suspended')),
  licence_checked_at timestamptz,
  review_note text check (char_length(review_note) <= 500),
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  submitted_at timestamptz not null default now(),
  -- Goes up on every write, so nobody approves details they have not seen.
  revision integer not null default 1,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint approved_listing_was_checked
    check (status <> 'approved' or licence_checked_at is not null)
);

create index if not exists lawyer_listings_status_city_idx
  on public.lawyer_listings (status, city);

-- A licence can only be live once. Pending rows may clash: an impostor must
-- not be able to block the real advocate.
create unique index if not exists lawyer_listings_live_licence_idx
  on public.lawyer_listings (
    bar_council,
    upper(regexp_replace(licence_number, '[^A-Za-z0-9]', '', 'g'))
  )
  where status = 'approved';

drop trigger if exists set_timestamp_lawyer_listings on public.lawyer_listings;
create trigger set_timestamp_lawyer_listings
before update on public.lawyer_listings
for each row execute function public.set_updated_at();

-- No policies on purpose, and no grants: service role only.
alter table public.lawyer_listings enable row level security;
revoke all on public.lawyer_listings from public, anon, authenticated;
grant all on public.lawyer_listings to service_role;

-- Bar cards: private bucket without storage policies, so only server code can
-- read or write it. The file is deleted once the licence has been checked.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('licence_cards', 'licence_cards', false, 4194304,
        array['image/jpeg', 'image/png', 'application/pdf'])
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;
