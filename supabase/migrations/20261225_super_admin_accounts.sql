-- Super admin: delete accounts and firms, end sessions (2026-12-25)
--
-- Safe to run more than once. Changes no existing data.

-- People who created a client, case or invoice could not be deleted, because
-- "created by" / "updated by" pointed at them. The record now stays and that
-- field becomes empty.
do $$
declare
  fk record;
begin
  for fk in
    select c.conname, c.conrelid::regclass as tbl, a.attname as col
    from pg_constraint c
    join pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1]
    join pg_namespace n on n.oid = c.connamespace
    where c.contype = 'f'
      and n.nspname = 'public'
      and c.confrelid = 'public.profiles'::regclass
      and c.confdeltype in ('a', 'r')
      and cardinality(c.conkey) = 1
      and not a.attnotnull
  loop
    execute format('alter table %s drop constraint %I', fk.tbl, fk.conname);
    execute format(
      'alter table %s add constraint %I foreign key (%I) references public.profiles(id) on delete set null',
      fk.tbl, fk.conname, fk.col
    );
  end loop;
end;
$$;

-- Deletes a firm, its records, its members' logins and its clients' portal
-- logins. All or nothing. Files in storage are removed by the server code.
create or replace function public.admin_delete_firm(p_firm_id uuid)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  accounts uuid[];
  removed integer;
begin
  if exists (
    select 1 from public.profiles p
    where p.is_super_admin
      and (p.firm_id = p_firm_id or p.id = (select f.owner_id from public.firms f where f.id = p_firm_id))
  ) then
    raise exception 'A super admin belongs to this firm' using errcode = '42501';
  end if;

  select coalesce(array_agg(p.id), '{}') into accounts
  from public.profiles p
  where p.firm_id = p_firm_id
     or (
       -- Portal logins of this firm's clients
       p.firm_id is null
       and coalesce(p.role, 'client') = 'client'
       and not p.is_super_admin
       and exists (select 1 from public.clients c where c.auth_user_id = p.id and c.firm_id = p_firm_id)
     );

  -- These two block the deletion of clients, so they go first.
  delete from public.invoices where firm_id = p_firm_id;
  delete from public.matters where firm_id = p_firm_id;
  delete from public.firms where id = p_firm_id;
  if not found then
    raise exception 'Firm not found' using errcode = 'P0002';
  end if;

  delete from auth.users where id = any(accounts);
  get diagnostics removed = row_count;
  return removed;
end;
$$;

-- Signs a person out everywhere, so a block takes effect at once.
create or replace function public.admin_end_sessions(p_user_id uuid)
returns void
language sql
security definer
set search_path = public
as $$
  delete from auth.sessions where user_id = p_user_id;
$$;

revoke all on function public.admin_delete_firm(uuid) from public, anon, authenticated;
revoke all on function public.admin_end_sessions(uuid) from public, anon, authenticated;
grant execute on function public.admin_delete_firm(uuid) to service_role;
grant execute on function public.admin_end_sessions(uuid) to service_role;
