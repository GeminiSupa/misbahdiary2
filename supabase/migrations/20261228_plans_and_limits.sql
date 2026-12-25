-- Plans, limits, payments from firms, and figures for the super admin (2026-12-28)
--
-- Safe to run more than once. Changes no existing records. Every firm starts on
-- the Free plan with every feature and no limits, so nobody notices anything
-- until you change a plan or a firm under Super Admin.
-- Run the whole file in the Supabase SQL editor.
--
-- The older subscription_* tables and firms.subscription_* columns belong to the
-- removed Stripe code. They are not used here because a firm owner can edit
-- their own row in "firms"; nothing below can be written by a firm.

-- ===========================================================================
-- 1. Tables. Only the server (service role) reads and writes them.
-- ===========================================================================
create table if not exists public.plans (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (char_length(trim(name)) between 1 and 60),
  price_monthly numeric(12,2) not null default 0 check (price_monthly >= 0),
  -- 0 means no limit, here and in firm_access.
  max_users integer not null default 0 check (max_users >= 0),
  max_cases integer not null default 0 check (max_cases >= 0),
  max_storage_mb integer not null default 0 check (max_storage_mb >= 0),
  -- Features this plan does not include. New features are therefore on by default.
  features_off text[] not null default '{}',
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);
-- Firms without a row in firm_access are on this plan.
create unique index if not exists plans_one_default on public.plans (is_default) where is_default;
insert into public.plans (name, is_default)
select 'Free', true where not exists (select 1 from public.plans where is_default)
on conflict (name) do nothing;

create table if not exists public.firm_access (
  firm_id uuid primary key references public.firms(id) on delete cascade,
  plan_id uuid not null references public.plans(id) on delete restrict,
  -- Empty means "as in the plan".
  max_users integer check (max_users >= 0),
  max_cases integer check (max_cases >= 0),
  max_storage_mb integer check (max_storage_mb >= 0),
  features_on text[] not null default '{}',
  features_off text[] not null default '{}',
  paused boolean not null default false,
  note text check (char_length(note) <= 1000),
  updated_at timestamptz not null default now()
);
create index if not exists firm_access_plan_idx on public.firm_access (plan_id);

-- What firms paid you. It outlives the firm, so your totals stay right.
create table if not exists public.firm_payments (
  id uuid primary key default gen_random_uuid(),
  firm_id uuid references public.firms(id) on delete set null,
  firm_name text not null,
  amount numeric(12,2) not null check (amount > 0),
  method text not null check (method in ('bank', 'raast', 'easypaisa', 'jazzcash', 'cash', 'card', 'other')),
  reference text check (char_length(reference) <= 120),
  paid_on date not null,
  covers_until date not null check (covers_until >= paid_on),
  recorded_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists firm_payments_firm_idx on public.firm_payments (firm_id);
create index if not exists firm_payments_paid_on_idx on public.firm_payments (paid_on desc);

alter table public.plans enable row level security;
alter table public.firm_access enable row level security;
alter table public.firm_payments enable row level security;
revoke all on public.plans, public.firm_access, public.firm_payments from anon, authenticated;
grant all on public.plans, public.firm_access, public.firm_payments to service_role;

-- ===========================================================================
-- 2. What one firm may use: its own settings first, then its plan.
-- ===========================================================================
create or replace function public.firm_limits(p_firm uuid)
returns table (
  plan_id uuid, plan_name text, price_monthly numeric, max_users integer, max_cases integer,
  max_storage_mb integer, features_off text[], paused boolean
)
language sql stable security definer set search_path = public
as $$
  select p.id, p.name, p.price_monthly,
         coalesce(a.max_users, p.max_users), coalesce(a.max_cases, p.max_cases), coalesce(a.max_storage_mb, p.max_storage_mb),
         array(
           select f from unnest(p.features_off) f where f <> all (coalesce(a.features_on, '{}'))
           union
           select f from unnest(a.features_off) f
         ),
         coalesce(a.paused, false)
  from (select 1) one
  left join firm_access a on a.firm_id = p_firm
  join plans p on p.id = coalesce(a.plan_id, (select d.id from plans d where d.is_default));
$$;

-- ===========================================================================
-- 3. The limits hold for every way in. VD001 marks a sentence people may read.
--    A firm already over a lowered limit keeps what it has but cannot add more.
-- ===========================================================================

-- Bytes a firm keeps in the case_files bucket, where every path starts with the firm's id.
create or replace function public.firm_storage_bytes(p_firm uuid) returns bigint
language sql stable security definer set search_path = public
as $$
  select coalesce(sum((metadata ->> 'size')::bigint), 0)::bigint
  from storage.objects where bucket_id = 'case_files' and name like p_firm::text || '/%';
$$;

create or replace function public.enforce_firm_limit() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  v_max bigint;
  v_used bigint;
begin
  if new.firm_id is null then return new; end if;
  if tg_op = 'UPDATE' and new.firm_id is not distinct from old.firm_id then return new; end if;

  select case tg_table_name when 'profiles' then l.max_users when 'matters' then l.max_cases else l.max_storage_mb end
    into v_max from firm_limits(new.firm_id) l;
  if coalesce(v_max, 0) = 0 then return new; end if;

  -- Two people saving at once must not both take the last place.
  perform pg_advisory_xact_lock(hashtextextended('limit:' || tg_table_name || new.firm_id, 0));

  if tg_table_name = 'profiles' then
    select count(*) into v_used from profiles where firm_id = new.firm_id and id <> new.id;
    if v_used >= v_max then
      raise exception 'This firm has reached its limit of users (%). Contact us to add more.', v_max using errcode = 'VD001';
    end if;
  elsif tg_table_name = 'matters' then
    select count(*) into v_used from matters where firm_id = new.firm_id;
    if v_used >= v_max then
      raise exception 'This firm has reached its limit of cases (%). Contact us to add more.', v_max using errcode = 'VD001';
    end if;
  else
    -- The app uploads the file first, so it is already counted. If this stops it, the app removes the file.
    if firm_storage_bytes(new.firm_id) > v_max * 1048576 then
      raise exception 'This firm has reached its limit of file space (% MB). Contact us to add more.', v_max using errcode = 'VD001';
    end if;
  end if;
  return new;
end $$;

drop trigger if exists enforce_user_limit on public.profiles;
create trigger enforce_user_limit before insert or update of firm_id on public.profiles
  for each row execute function public.enforce_firm_limit();
drop trigger if exists enforce_case_limit on public.matters;
create trigger enforce_case_limit before insert on public.matters
  for each row execute function public.enforce_firm_limit();
drop trigger if exists enforce_storage_limit on public.documents;
create trigger enforce_storage_limit before insert on public.documents
  for each row execute function public.enforce_firm_limit();

-- Changes the plan for new firms. Firms that simply followed the old one stay on it.
create or replace function public.admin_set_default_plan(p_plan uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from plans where id = p_plan) then
    raise exception 'Plan not found' using errcode = 'P0002';
  end if;
  insert into firm_access (firm_id, plan_id)
  select f.id, d.id from firms f cross join plans d
  where d.is_default and not exists (select 1 from firm_access a where a.firm_id = f.id);
  update plans set is_default = false where is_default;
  update plans set is_default = true where id = p_plan;
end $$;

-- ===========================================================================
-- 4. Figures for the super admin pages. One JSON value, so the API's limit of
--    1000 rows does not cut the list short. Counts only, no client or case text.
-- ===========================================================================
create or replace function public.admin_firms(p_firm uuid default null) returns jsonb
language sql stable security definer set search_path = public as $$
  with seen as (
    select u.id, u.email::text as email, greatest(u.last_sign_in_at, max(s.updated_at)) as last_seen
    from auth.users u left join auth.sessions s on s.user_id = u.id
    group by u.id, u.email, u.last_sign_in_at
  ),
  members as (
    select p.firm_id, count(*) as users, count(*) filter (where seen.last_seen > now() - interval '30 days') as active_users,
           max(seen.last_seen) as last_seen
    from profiles p left join seen on seen.id = p.id
    where p.firm_id is not null and (p_firm is null or p.firm_id = p_firm) group by p.firm_id
  ),
  cases as (
    select firm_id, count(*) as cases, count(*) filter (where created_at > now() - interval '30 days') as new_cases
    from matters where p_firm is null or firm_id = p_firm group by firm_id
  ),
  people as (select firm_id, count(*) as clients from clients where p_firm is null or firm_id = p_firm group by firm_id),
  bills as (select firm_id, count(*) as invoices from invoices where p_firm is null or firm_id = p_firm group by firm_id),
  files as (select firm_id, count(*) as documents from documents where p_firm is null or firm_id = p_firm group by firm_id),
  stored as (
    select split_part(name, '/', 1) as firm, sum((metadata ->> 'size')::bigint) as bytes
    from storage.objects where bucket_id = 'case_files' and (p_firm is null or name like p_firm::text || '/%') group by 1
  ),
  paid as (
    select firm_id, sum(amount) as total, max(covers_until) as until
    from firm_payments where firm_id is not null group by firm_id
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', f.id, 'name', f.name, 'contact_email', f.contact_email, 'contact_phone', f.contact_phone, 'address', f.address,
    'created_at', f.created_at, 'owner_id', f.owner_id, 'owner_name', o.full_name, 'owner_email', oe.email,
    'users', coalesce(members.users, 0), 'active_users', coalesce(members.active_users, 0), 'last_seen', members.last_seen,
    'cases', coalesce(cases.cases, 0), 'new_cases', coalesce(cases.new_cases, 0), 'clients', coalesce(people.clients, 0),
    'invoices', coalesce(bills.invoices, 0), 'documents', coalesce(files.documents, 0), 'storage_bytes', coalesce(stored.bytes, 0),
    'paid_total', coalesce(paid.total, 0), 'paid_until', paid.until,
    'plan_id', l.plan_id, 'plan_name', l.plan_name, 'price_monthly', l.price_monthly, 'max_users', l.max_users,
    'max_cases', l.max_cases, 'max_storage_mb', l.max_storage_mb, 'features_off', to_jsonb(l.features_off), 'paused', l.paused,
    'own', (select to_jsonb(a) from firm_access a where a.firm_id = f.id)
  ) order by f.created_at desc), '[]'::jsonb)
  from firms f
  cross join lateral firm_limits(f.id) l
  left join profiles o on o.id = f.owner_id
  left join seen oe on oe.id = f.owner_id
  left join members on members.firm_id = f.id
  left join cases on cases.firm_id = f.id
  left join people on people.firm_id = f.id
  left join bills on bills.firm_id = f.id
  left join files on files.firm_id = f.id
  left join stored on stored.firm = f.id::text
  left join paid on paid.firm_id = f.id
  where p_firm is null or f.id = p_firm;
$$;

create or replace function public.admin_users(p_user uuid default null, p_firm uuid default null) returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', p.id, 'full_name', p.full_name, 'email', u.email, 'phone', p.phone, 'role', p.role, 'language', p.language_preference,
    'firm_id', p.firm_id, 'firm_name', f.name, 'is_firm_owner', coalesce(f.owner_id = p.id, false), 'is_super_admin', p.is_super_admin,
    'is_blocked', coalesce(u.banned_until > now(), false), 'email_confirmed', u.email_confirmed_at is not null,
    'sign_in_with', coalesce(u.raw_app_meta_data ->> 'provider', 'email'),
    'is_portal_client', p.firm_id is null and exists (select 1 from clients c where c.auth_user_id = p.id),
    'last_seen', greatest(u.last_sign_in_at, (select max(s.updated_at) from auth.sessions s where s.user_id = p.id)),
    'created_at', p.created_at
  ) order by p.created_at desc), '[]'::jsonb)
  from profiles p
  left join auth.users u on u.id = p.id
  left join firms f on f.id = p.firm_id
  where (p_user is null or p.id = p_user) and (p_firm is null or p.firm_id = p_firm);
$$;

revoke all on function public.firm_limits(uuid) from public, anon, authenticated;
revoke all on function public.firm_storage_bytes(uuid) from public, anon, authenticated;
revoke all on function public.enforce_firm_limit() from public, anon, authenticated;
revoke all on function public.admin_set_default_plan(uuid) from public, anon, authenticated;
revoke all on function public.admin_firms(uuid) from public, anon, authenticated;
revoke all on function public.admin_users(uuid, uuid) from public, anon, authenticated;
grant execute on function public.firm_limits(uuid) to service_role;
grant execute on function public.admin_set_default_plan(uuid) to service_role;
grant execute on function public.admin_firms(uuid) to service_role;
grant execute on function public.admin_users(uuid, uuid) to service_role;

notify pgrst, 'reload schema';
