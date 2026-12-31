-- Immigration lawyers abroad, asylum cases, legal deadlines and reminders (2026-12-31)
--
--  1  firms: the country, currency and time zone they work in
--  2  lawyer_listings: lawyers licensed in the USA, the UK or Europe
--  3  listing_enquiries: what a person looking for an immigration lawyer needs
--  4  immigration_cases, immigration_family: one asylum or immigration case
--  5  matter_deadlines, matter_checklist: for every kind of case
--  6  reminder choices, devices, and the function that finds what is due
--
-- Safe to run more than once. Run AFTER 20261230_role_boundaries.sql.
-- Changes no existing data: every firm and listing stays in Pakistan.

-- ===========================================================================
-- 1. Firms
-- ===========================================================================
alter table public.firms add column if not exists country text not null default 'PK';
alter table public.firms add column if not exists currency text not null default 'PKR';
alter table public.firms drop constraint if exists firms_country_check;
alter table public.firms add constraint firms_country_check check (country ~ '^[A-Z]{2}$');
alter table public.firms drop constraint if exists firms_currency_check;
alter table public.firms add constraint firms_currency_check check (currency ~ '^[A-Z]{3}$');

-- A time zone the database does not know must not stop everybody's reminders.
create or replace function public.safe_zone(p_zone text) returns text
language plpgsql stable set search_path = public as $$
begin
  perform now() at time zone p_zone;
  return coalesce(nullif(p_zone, ''), 'Asia/Karachi');
exception when others then
  return 'Asia/Karachi';
end $$;

create or replace function public.protect_firm_zone() returns trigger
language plpgsql set search_path = public as $$
begin
  if new.timezone is not null and new.timezone is distinct from public.safe_zone(new.timezone) then
    raise exception 'Choose a time zone from the list.' using errcode = 'VD001';
  end if;
  return new;
end $$;
drop trigger if exists protect_firm_zone on public.firms;
create trigger protect_firm_zone before insert or update of timezone on public.firms
  for each row execute function public.protect_firm_zone();

-- ===========================================================================
-- 2. Listings of lawyers outside Pakistan
-- ===========================================================================
alter table public.lawyer_listings
  add column if not exists country text not null default 'PK',
  -- US state or territory of the licence.
  add column if not exists licence_region text,
  add column if not exists licence_expires_on date,
  add column if not exists organisation text,
  -- Someone who may only work under a supervising lawyer.
  add column if not exists supervised_by text,
  add column if not exists services text[] not null default '{}',
  add column if not exists fee_options text[] not null default '{}',
  add column if not exists meeting_options text[] not null default '{}',
  add column if not exists whole_country boolean not null default false,
  add column if not exists interpreter boolean not null default false,
  add column if not exists takes_detained boolean not null default false,
  add column if not exists accepting_cases boolean not null default true;

alter table public.lawyer_listings drop constraint if exists listing_country_check;
alter table public.lawyer_listings add constraint listing_country_check check (country ~ '^[A-Z]{2}$');
alter table public.lawyer_listings drop constraint if exists listing_abroad_check;
alter table public.lawyer_listings add constraint listing_abroad_check check (
  char_length(licence_region) <= 60 and char_length(organisation) <= 160 and char_length(supervised_by) <= 120
  and cardinality(services) <= 20 and cardinality(fee_options) <= 8 and cardinality(meeting_options) <= 4
  and (country = 'PK' or cardinality(services) >= 1)
);
-- Numbers of any country, but a listing in Pakistan keeps a Pakistani number.
alter table public.lawyer_listings drop constraint if exists lawyer_listings_phone_check;
alter table public.lawyer_listings add constraint lawyer_listings_phone_check check (
  phone ~ '^\+[1-9][0-9]{7,14}$' and (country <> 'PK' or phone ~ '^\+92[0-9]{9,10}$')
);
create index if not exists lawyer_listings_country_idx on public.lawyer_listings (country, status);

-- In the USA the same number can exist in two states, so the state is part of it.
drop index if exists public.lawyer_listings_live_licence_idx;
create unique index lawyer_listings_live_licence_idx
  on public.lawyer_listings (
    bar_council, coalesce(licence_region, ''),
    upper(regexp_replace(licence_number, '[^A-Za-z0-9]', '', 'g'))
  )
  where status = 'approved' and licence_checked_at is not null;

-- ===========================================================================
-- 3. What the person asking needs. All optional; only the lawyer sees it.
-- ===========================================================================
alter table public.listing_enquiries
  add column if not exists need text,
  add column if not exists case_country text,
  add column if not exists detained boolean not null default false,
  add column if not exists key_date date,
  add column if not exists key_date_kind text,
  add column if not exists language text,
  add column if not exists safe_contact text,
  add column if not exists matter_id uuid references public.matters(id) on delete set null;
alter table public.listing_enquiries drop constraint if exists enquiry_intake_check;
alter table public.listing_enquiries add constraint enquiry_intake_check check (
  char_length(need) <= 60 and case_country ~ '^[A-Z]{2}$' and char_length(key_date_kind) <= 60
  and char_length(language) <= 60 and char_length(safe_contact) <= 200
);

-- ===========================================================================
-- 4. Immigration details of a case. Same readers as the case itself.
-- ===========================================================================
create table if not exists public.immigration_cases (
  matter_id uuid primary key references public.matters(id) on delete cascade,
  firm_id uuid not null references public.firms(id) on delete cascade,
  country text not null check (country ~ '^[A-Z]{2}$'),
  route text not null check (char_length(route) <= 60),
  stage text not null check (char_length(stage) <= 60),

  -- The person
  nationality text check (char_length(nationality) <= 80),
  other_nationality text check (char_length(other_nationality) <= 80),
  date_of_birth date,
  language text check (char_length(language) <= 60),
  interpreter_needed boolean not null default false,
  interpreter_note text check (char_length(interpreter_note) <= 200),
  safe_contact text check (char_length(safe_contact) <= 300),
  care_needs text[] not null default '{}' check (cardinality(care_needs) <= 10),

  -- Entry and permission to stay
  arrived_on date,
  arrival_place text check (char_length(arrival_place) <= 120),
  arrival_manner text check (char_length(arrival_manner) <= 60),
  permission text check (char_length(permission) <= 120),
  permission_expires_on date,

  -- The claim
  registered_on date,
  filed_on date,
  grounds text[] not null default '{}' check (cardinality(grounds) <= 10),
  decided_on date,
  decision text check (char_length(decision) <= 60),

  -- References and people at the authority
  person_ref text check (char_length(person_ref) <= 60),
  case_ref text check (char_length(case_ref) <= 60),
  appeal_ref text check (char_length(appeal_ref) <= 60),
  office text check (char_length(office) <= 160),
  judge text check (char_length(judge) <= 120),
  representation_filed_on date,

  -- Custody
  detained boolean not null default false,
  detained_at text check (char_length(detained_at) <= 200),
  release_status text check (char_length(release_status) <= 60),

  -- Work and money
  work_permit_filed_on date,
  work_permit_expires_on date,
  funding text check (char_length(funding) <= 60),
  funding_ref text check (char_length(funding_ref) <= 60),

  updated_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.immigration_family (
  id uuid primary key default gen_random_uuid(),
  matter_id uuid not null references public.matters(id) on delete cascade,
  firm_id uuid not null references public.firms(id) on delete cascade,
  full_name text not null check (char_length(trim(full_name)) between 1 and 120),
  relation text not null check (char_length(relation) <= 40),
  date_of_birth date,
  nationality text check (char_length(nationality) <= 80),
  lives_in text check (char_length(lives_in) <= 120),
  included boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists immigration_family_matter_idx on public.immigration_family (matter_id);

-- ===========================================================================
-- 5. Deadlines and papers, for every kind of case
-- ===========================================================================
create table if not exists public.matter_deadlines (
  id uuid primary key default gen_random_uuid(),
  matter_id uuid not null references public.matters(id) on delete cascade,
  firm_id uuid not null references public.firms(id) on delete cascade,
  title text not null check (char_length(trim(title)) between 1 and 200),
  due_on date not null,
  -- How the date was found: a rule of lib/immigration/deadlines.ts and its first day.
  rule text check (char_length(rule) <= 60),
  counted_from date,
  note text check (char_length(note) <= 1000),
  assigned_to uuid references public.profiles(id) on delete set null,
  share_with_client boolean not null default false,
  done_at timestamptz,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists matter_deadlines_matter_idx on public.matter_deadlines (matter_id, due_on);
create index if not exists matter_deadlines_open_idx on public.matter_deadlines (due_on) where done_at is null;

create table if not exists public.matter_checklist (
  id uuid primary key default gen_random_uuid(),
  matter_id uuid not null references public.matters(id) on delete cascade,
  firm_id uuid not null references public.firms(id) on delete cascade,
  title text not null check (char_length(trim(title)) between 1 and 200),
  status text not null default 'needed' check (status in ('needed', 'asked', 'received', 'translating', 'ready', 'filed')),
  needs_translation boolean not null default false,
  share_with_client boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists matter_checklist_matter_idx on public.matter_checklist (matter_id, created_at);

-- The firm always comes from the case, never from the person writing.
create or replace function public.firm_from_matter() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'UPDATE' then new.matter_id := old.matter_id; end if;
  select m.firm_id into new.firm_id from matters m where m.id = new.matter_id;
  if tg_table_name = 'matter_deadlines' then
    if (to_jsonb(new) ->> 'assigned_to') is not null and not exists (
      select 1 from profiles p where p.id = (to_jsonb(new) ->> 'assigned_to')::uuid and p.firm_id = new.firm_id and p.role is distinct from 'client'
    ) then
      raise exception 'Choose a person from your firm.' using errcode = 'VD001';
    end if;
  end if;
  return new;
end $$;

do $$
declare t text;
begin
  foreach t in array array['immigration_cases', 'immigration_family', 'matter_deadlines', 'matter_checklist'] loop
    execute format('drop trigger if exists firm_from_matter on public.%I', t);
    execute format('create trigger firm_from_matter before insert or update on public.%I for each row execute function public.firm_from_matter()', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from public, anon, authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('grant all on public.%I to service_role', t);
    execute format('drop policy if exists "Team of the case" on public.%I', t);
    execute format('create policy "Team of the case" on public.%I for all to authenticated using (public.can_see_matter(matter_id)) with check (public.can_see_matter(matter_id))', t);
  end loop;
end $$;
drop trigger if exists set_timestamp_immigration_cases on public.immigration_cases;
create trigger set_timestamp_immigration_cases before update on public.immigration_cases
  for each row execute function public.set_updated_at();

-- What kind of appointment it is: a hearing, an interview, fingerprints.
alter table public.hearings add column if not exists kind text;
alter table public.hearings drop constraint if exists hearings_kind_check;
alter table public.hearings add constraint hearings_kind_check check (char_length(kind) <= 60);

-- ===========================================================================
-- 6. Reminders
-- ===========================================================================
alter table public.notification_preferences
  add column if not exists deadline_reminders boolean not null default true,
  add column if not exists message_alerts boolean not null default true,
  -- Hours before a hearing or deadline: two weeks, a week, three days, a day, two hours.
  add column if not exists reminder_hours integer[] not null default '{168,24,2}';
alter table public.notification_preferences drop constraint if exists reminder_hours_check;
alter table public.notification_preferences add constraint reminder_hours_check
  check (cardinality(reminder_hours) between 1 and 5 and reminder_hours <@ array[336, 168, 72, 24, 2]);

-- A browser or phone that agreed to notifications. Server code only.
create table if not exists public.push_devices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('web', 'android')),
  endpoint text unique check (char_length(endpoint) <= 1000),
  p256dh text check (char_length(p256dh) <= 200),
  auth text check (char_length(auth) <= 100),
  -- The Android app asks for its notifications with a secret; only its hash is kept.
  token_hash text unique check (char_length(token_hash) = 64),
  locale text not null default 'en' check (locale in ('en', 'ur')),
  seen_until timestamptz not null default now(),
  created_at timestamptz not null default now(),
  check ((kind = 'web' and endpoint is not null and p256dh is not null and auth is not null) or (kind = 'android' and token_hash is not null))
);
create index if not exists push_devices_user_idx on public.push_devices (user_id);

-- One reminder per person, event, date and distance.
create table if not exists public.reminder_log (
  user_id uuid not null references auth.users(id) on delete cascade,
  subject text not null,
  hours integer not null,
  sent_at timestamptz not null default now(),
  primary key (user_id, subject, hours)
);
create index if not exists reminder_log_sent_idx on public.reminder_log (sent_at);
alter table public.push_devices enable row level security;
alter table public.reminder_log enable row level security;
revoke all on public.push_devices, public.reminder_log from public, anon, authenticated;
grant all on public.push_devices, public.reminder_log to service_role;

-- Writes a notification for everything that is close enough, once, and returns
-- them so the server can also send them to phones. p_user limits it to one person.
-- A deadline or task counts as 9 in the morning of its day, where the firm works.
create or replace function public.create_due_reminders(p_user uuid default null)
returns table (person uuid, kind text, title text, message text, link text)
language plpgsql security definer set search_path = public as $$
declare r record;
begin
  for r in
    with firm as (select f.id, f.owner_id, safe_zone(f.timezone) as zone from firms f),
    team as (
      -- People on the case, or the owner when nobody is.
      select m.id as matter_id, p.id as person
      from matters m join profiles p on p.firm_id = m.firm_id and p.role is distinct from 'client'
      where p.id = m.created_by or p.id = any(coalesce(m.assigned_attorneys, '{}'))
      union
      select m.id, f.owner_id from matters m join firm f on f.id = m.firm_id
      where f.owner_id is not null and not exists (
        select 1 from profiles p where p.firm_id = m.firm_id and (p.id = m.created_by or p.id = any(coalesce(m.assigned_attorneys, '{}')))
      )
    ),
    portal as (
      select m.id as matter_id, c.auth_user_id as person
      from matters m join clients c on c.id = m.client_id where c.auth_user_id is not null and c.portal_enabled
    ),
    event as (
      select 'hearing:' || h.id || ':' || extract(epoch from h.scheduled_at)::bigint as subject, 'hearing' as kind, coalesce(nullif(h.kind, ''), 'Hearing') as what,
        h.scheduled_at as at, true as has_time, h.firm_id, h.matter_id, h.location as place, null::uuid as only_person, true as for_client
      from hearings h where h.status = 'scheduled' and h.matter_id is not null and h.scheduled_at > now() and h.scheduled_at < now() + interval '15 days'
      union all
      select 'deadline:' || d.id || ':' || d.due_on, 'deadline', 'Deadline', (d.due_on + time '09:00') at time zone f.zone, false,
        d.firm_id, d.matter_id, d.title, null, d.share_with_client
      from matter_deadlines d join firm f on f.id = d.firm_id
      where d.done_at is null and d.due_on between current_date - 1 and current_date + 16
      union all
      select 'task:' || t.id || ':' || t.due_on, 'task', 'Task', (t.due_on + time '09:00') at time zone f.zone, false,
        t.firm_id, t.matter_id, t.title, coalesce(t.assigned_to, t.created_by), false
      from tasks t join firm f on f.id = t.firm_id
      where t.done_at is null and t.due_on between current_date - 1 and current_date + 16
    ),
    told as (
      select e.*, team.person, false as is_client from event e join team on team.matter_id = e.matter_id where e.only_person is null
      union
      -- Not to someone who has left the firm since.
      select e.*, p.id, false from event e join matter_deadlines d on e.kind = 'deadline' and e.subject = 'deadline:' || d.id || ':' || d.due_on
        join profiles p on p.id = d.assigned_to and p.firm_id = e.firm_id and p.role is distinct from 'client'
      union
      select e.*, e.only_person, false from event e join profiles p on p.id = e.only_person and p.firm_id = e.firm_id
      union
      select e.*, portal.person, true from event e join portal on portal.matter_id = e.matter_id where e.for_client
    ),
    due as (
      select t.*, f.zone, m.serial_number,
        -- The closest step that has been reached.
        (select min(h) from unnest(coalesce(np.reminder_hours, '{168,24,2}')) h where t.at - now() <= h * interval '1 hour') as hours,
        (t.at at time zone f.zone)::date - (now() at time zone f.zone)::date as days
      from told t join firm f on f.id = t.firm_id left join matters m on m.id = t.matter_id
        left join notification_preferences np on np.profile_id = t.person
      where (p_user is null or t.person = p_user)
        and exists (select 1 from profiles p where p.id = t.person)
        and case when t.kind = 'hearing' then coalesce(np.hearing_reminders, true) else coalesce(np.deadline_reminders, true) end
    )
    select d.* from due d
    where d.hours is not null and d.days >= 0
      and not exists (select 1 from reminder_log l where l.user_id = d.person and l.subject = d.subject and l.hours <= d.hours)
    order by d.at limit 1000
  loop
    insert into reminder_log (user_id, subject, hours) values (r.person, r.subject, r.hours) on conflict do nothing;
    if not found then continue; end if;
    person := r.person;
    kind := r.kind;
    title := r.what || case r.days when 0 then ': today' when 1 then ': tomorrow' else ': in ' || r.days || ' days' end;
    message := concat_ws(', ', r.serial_number,
      to_char(r.at at time zone r.zone, case when r.has_time then 'DD Mon YYYY, FMHH12:MI AM' else 'DD Mon YYYY' end), nullif(trim(r.place), ''));
    link := case when r.is_client then '/client/dashboard' when r.kind = 'hearing' then '/calendar'
      when r.matter_id is not null then '/cases/' || r.matter_id else '/tasks' end;
    insert into notifications (firm_id, user_id, type, title, message, link) values (r.firm_id, r.person, r.kind || '_reminder', title, message, link);
    -- The older hourly function (supabase/functions/reminders) then leaves this hearing alone.
    if r.kind = 'hearing' and r.hours <= 24 then
      update hearings set reminder_sent_at = coalesce(reminder_sent_at, now()) where id = split_part(r.subject, ':', 2)::uuid;
    end if;
    return next;
  end loop;

  -- A licence that runs out soon: 60 and 14 days before.
  for r in
    select l.user_id as person, p.firm_id, l.licence_expires_on as day, case when l.licence_expires_on - current_date <= 14 then 336 else 1440 end as hours
    from lawyer_listings l join profiles p on p.id = l.user_id
    where p.firm_id is not null and l.status = 'approved' and l.licence_expires_on between current_date and current_date + 60 and (p_user is null or l.user_id = p_user)
  loop
    insert into reminder_log (user_id, subject, hours) values (r.person, 'licence:' || r.day, r.hours) on conflict do nothing;
    if not found then continue; end if;
    person := r.person; kind := 'licence'; title := 'Your licence ends soon'; message := to_char(r.day, 'DD Mon YYYY'); link := '/my-listing';
    insert into notifications (firm_id, user_id, type, title, message, link) values (r.firm_id, r.person, 'licence_reminder', title, message, link);
    return next;
  end loop;
  delete from reminder_log where sent_at < now() - interval '120 days';
end $$;
revoke all on function public.create_due_reminders(uuid), public.firm_from_matter(), public.protect_firm_zone() from public, anon, authenticated;
grant execute on function public.create_due_reminders(uuid) to service_role;
