-- Security hardening (2026-12-02)
--
-- Fixes:
--   C1  Users could change their own profile's firm_id / role / is_super_admin
--       (and firms.owner_id) through the public API.
--   C2  Client portal columns (clients.auth_user_id / portal_enabled) could be
--       pointed at arbitrary accounts by any firm member.
--   H1  Invitations, firm settings and matter child tables (case history,
--       finances, hearings, documents) ignored firm roles.
--   H2  Portal clients could read internal columns (clients.notes, matter
--       metadata, lawyer profiles) directly through the API. Portal data is
--       now served only by the server routes under /api/client/*.
--   H3  Persistent rate limiting for signup / contact / portal links.
--
-- Safe to run more than once. Run AFTER schema.sql and rls-policies-matters.sql
-- (scripts/apply-schema.mjs does this automatically).

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------

-- True for the service role key and for direct database sessions (SQL editor,
-- migrations, auth triggers). False for signed-in users and anonymous visitors.
create or replace function public.is_privileged_db_caller()
returns boolean
language sql
stable
as $$
  select coalesce(
    nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role',
    nullif(current_setting('request.jwt.claim.role', true), ''),
    ''
  ) not in ('authenticated', 'anon');
$$;

create or replace function public.is_principal_or_owner(firm_id_param uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.firms f
    where f.id = firm_id_param and f.owner_id = auth.uid()
  )
  or exists (
    select 1 from public.profiles p
    where p.id = auth.uid()
      and p.firm_id = firm_id_param
      and p.role = 'principal_partner'
  );
$$;

-- Same visibility rules as the matters policies in rls-policies-matters.sql.
create or replace function public.can_see_matter(matter_id_param uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.matters m
    join public.profiles p on p.id = auth.uid() and p.firm_id = m.firm_id
    where m.id = matter_id_param
      and (
        public.is_principal_or_owner(m.firm_id)
        or m.created_by = auth.uid()
        or auth.uid() = any(coalesce(m.assigned_attorneys, '{}'::uuid[]))
      )
  );
$$;

-- ---------------------------------------------------------------------------
-- C1: profiles — users may edit only their own name/phone/preferences
-- ---------------------------------------------------------------------------

drop policy if exists "Users manage their profile" on public.profiles;
drop policy if exists "Users update their profile" on public.profiles;
create policy "Users update their profile"
  on public.profiles
  for update
  using (auth.uid() = id)
  with check (auth.uid() = id);
-- No user-level INSERT or DELETE: profiles are created by the auth trigger and
-- changed by trusted server code (service role).

create or replace function public.protect_profile_privileged_columns()
returns trigger
language plpgsql
as $$
declare
  old_row jsonb := to_jsonb(old);
  new_row jsonb := to_jsonb(new);
  col text;
begin
  if public.is_privileged_db_caller() then
    return new;
  end if;

  foreach col in array array['firm_id', 'role', 'is_super_admin', 'is_active', 'created_by'] loop
    if (new_row -> col) is distinct from (old_row -> col) then
      raise exception 'Not allowed to change profile field "%"', col
        using errcode = '42501';
    end if;
  end loop;

  return new;
end;
$$;

drop trigger if exists protect_profile_privileged_columns on public.profiles;
create trigger protect_profile_privileged_columns
before update on public.profiles
for each row execute function public.protect_profile_privileged_columns();

-- New accounts always start as plain users. The role in user-supplied signup
-- metadata is ignored; trusted server code assigns roles afterwards.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, role, full_name, created_at, updated_at)
  values (
    new.id,
    'client',
    nullif(left(new.raw_user_meta_data ->> 'full_name', 120), ''),
    timezone('utc', now()),
    timezone('utc', now())
  )
  on conflict (id) do update
    set full_name = coalesce(profiles.full_name, excluded.full_name),
        updated_at = timezone('utc', now());

  insert into public.notification_preferences (profile_id)
  values (new.id)
  on conflict (profile_id) do nothing;

  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- C1 / H1: firms — only owners and principal partners edit firm settings,
-- nobody changes owner_id through the API, firms are created server-side.
-- ---------------------------------------------------------------------------

drop policy if exists "Authenticated users can create firm" on public.firms;

drop policy if exists "Firm members can update firm" on public.firms;
create policy "Firm members can update firm"
  on public.firms
  for update
  using (public.is_principal_or_owner(id))
  with check (public.is_principal_or_owner(id));

create or replace function public.protect_firm_owner()
returns trigger
language plpgsql
as $$
begin
  if not public.is_privileged_db_caller()
     and new.owner_id is distinct from old.owner_id then
    raise exception 'Not allowed to change the firm owner' using errcode = '42501';
  end if;
  return new;
end;
$$;

drop trigger if exists protect_firm_owner on public.firms;
create trigger protect_firm_owner
before update on public.firms
for each row execute function public.protect_firm_owner();

-- ---------------------------------------------------------------------------
-- C2: clients — portal linkage is set only by trusted server routes
-- ---------------------------------------------------------------------------

create or replace function public.protect_client_portal_columns()
returns trigger
language plpgsql
as $$
declare
  new_row jsonb := to_jsonb(new);
begin
  if public.is_privileged_db_caller() then
    return new;
  end if;

  if tg_op = 'INSERT' then
    if (new_row ->> 'auth_user_id') is not null
       or coalesce((new_row ->> 'portal_enabled')::boolean, false) then
      raise exception 'Client portal access must be enabled from the client page'
        using errcode = '42501';
    end if;
  elsif (new_row -> 'auth_user_id') is distinct from (to_jsonb(old) -> 'auth_user_id')
     or (new_row -> 'portal_enabled') is distinct from (to_jsonb(old) -> 'portal_enabled') then
    raise exception 'Client portal access must be changed from the client page'
      using errcode = '42501';
  end if;

  return new;
end;
$$;

drop trigger if exists protect_client_portal_columns on public.clients;
create trigger protect_client_portal_columns
before insert or update on public.clients
for each row execute function public.protect_client_portal_columns();

-- ---------------------------------------------------------------------------
-- H1: invitations — any member may see them, only owners/partners write them
-- ---------------------------------------------------------------------------

drop policy if exists "Firm members manage invitations" on public.firm_invitations;
drop policy if exists "Firm members view invitations" on public.firm_invitations;
drop policy if exists "Firm admins manage invitations" on public.firm_invitations;

create policy "Firm members view invitations"
  on public.firm_invitations
  for select
  using (public.is_member_of_firm(firm_id));

create policy "Firm admins manage invitations"
  on public.firm_invitations
  for all
  using (public.is_principal_or_owner(firm_id))
  with check (public.is_principal_or_owner(firm_id));

-- ---------------------------------------------------------------------------
-- H1: matter child tables follow the same role rules as matters
-- ---------------------------------------------------------------------------

drop policy if exists "Firm members manage case histories" on public.case_histories;
create policy "Firm members manage case histories"
  on public.case_histories
  for all
  using (public.is_member_of_firm(firm_id) and public.can_see_matter(matter_id))
  with check (public.is_member_of_firm(firm_id) and public.can_see_matter(matter_id));

drop policy if exists "Firm members manage finances" on public.finances;
create policy "Firm members manage finances"
  on public.finances
  for all
  using (
    public.is_member_of_firm(firm_id)
    and (matter_id is null or public.can_see_matter(matter_id))
  )
  with check (
    public.is_member_of_firm(firm_id)
    and (matter_id is null or public.can_see_matter(matter_id))
  );

drop policy if exists "Firm members manage hearings" on public.hearings;
create policy "Firm members manage hearings"
  on public.hearings
  for all
  using (
    public.is_member_of_firm(firm_id)
    and (matter_id is null or public.can_see_matter(matter_id))
  )
  with check (
    public.is_member_of_firm(firm_id)
    and (matter_id is null or public.can_see_matter(matter_id))
  );

drop policy if exists "Firm members manage documents" on public.documents;
create policy "Firm members manage documents"
  on public.documents
  for all
  using (
    public.is_member_of_firm(firm_id)
    and (matter_id is null or public.can_see_matter(matter_id))
  )
  with check (
    public.is_member_of_firm(firm_id)
    and (matter_id is null or public.can_see_matter(matter_id))
  );

-- ---------------------------------------------------------------------------
-- H2: portal clients get no direct table access (server routes only).
-- They keep read access to their own message thread.
-- ---------------------------------------------------------------------------

drop policy if exists "Portal user reads own client" on public.clients;
drop policy if exists "Portal client reads firm lawyers" on public.profiles;
drop policy if exists "Portal client selects own matters" on public.matters;
drop policy if exists "Portal client selects case history" on public.case_histories;
drop policy if exists "Portal client selects own cases" on public.cases;
drop policy if exists "Portal client selects hearings" on public.hearings;
drop policy if exists "Portal client selects own invoices" on public.invoices;
drop policy if exists "Portal client inserts lawyer messages" on public.client_lawyer_messages;

-- ---------------------------------------------------------------------------
-- H3: persistent rate limiting (works across serverless instances)
-- ---------------------------------------------------------------------------

create table if not exists public.rate_limit_hits (
  id bigint generated always as identity primary key,
  key text not null,
  hit_at timestamptz not null default now()
);

create index if not exists rate_limit_hits_key_hit_at_idx
  on public.rate_limit_hits (key, hit_at desc);

alter table public.rate_limit_hits enable row level security;
-- No policies: only the service role (which bypasses RLS) touches this table.

-- Records a hit and returns true when the caller is over the limit.
create or replace function public.hit_rate_limit(
  p_key text,
  p_window_seconds integer,
  p_max integer
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  recent integer;
begin
  perform pg_advisory_xact_lock(hashtext(p_key));

  delete from public.rate_limit_hits
  where key = p_key
    and hit_at < now() - make_interval(secs => p_window_seconds);

  select count(*) into recent
  from public.rate_limit_hits
  where key = p_key;

  if recent >= p_max then
    return true;
  end if;

  insert into public.rate_limit_hits (key) values (p_key);
  return false;
end;
$$;

revoke all on function public.hit_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.hit_rate_limit(text, integer, integer) to service_role;

-- ---------------------------------------------------------------------------
-- C2 backfill: tag existing portal-only accounts with the firm that owns them,
-- so that firm can keep managing their portal password. Accounts that also
-- belong to a firm (lawyers) or are platform admins are never tagged.
-- ---------------------------------------------------------------------------

update auth.users u
set raw_app_meta_data = coalesce(u.raw_app_meta_data, '{}'::jsonb)
  || jsonb_build_object('portal_firm_id', c.firm_id::text)
from public.clients c
left join public.profiles p on p.id = c.auth_user_id
where c.auth_user_id = u.id
  and c.portal_enabled is true
  and p.firm_id is null
  and coalesce(p.is_super_admin, false) = false
  and coalesce(p.role, 'client') = 'client'
  and not (coalesce(u.raw_app_meta_data, '{}'::jsonb) ? 'portal_firm_id');
