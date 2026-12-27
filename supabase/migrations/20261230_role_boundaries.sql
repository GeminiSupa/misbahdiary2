-- Role boundaries (2026-12-30)
--
-- The mobile app, the website and anyone holding the public API key all reach
-- the same database, so the rules have to hold here and not only in the pages.
--
-- Fixes:
--   R1  A person invited to a firm with the role "client" counted as a full
--       member and could read every client, case and invoice.
--   R2  Any member could read invitation tokens, and so accept an invitation
--       meant for a principal partner.
--   R3  Any member could open, replace or delete every file of the firm, also
--       of cases they may not see, and register a file of another case or firm.
--   R4  Private team messages were readable by the whole firm, and a recipient
--       could rewrite what they had received.
--   R5  Invoices, time, calendar entries, payment links and client messages of
--       hidden cases were readable. Deleting clients and changing or deleting
--       invoices was limited to principals in the app only.
--   R6  A calendar entry could be placed in the calendar of another firm.
--   R7  Cases and invoices could point to a client of another firm.
--
-- Safe to run more than once. Run AFTER 20261202_security_hardening.sql (and
-- after 20261227_office_accounts.sql where that is used).
-- Data it changes: open invitations with the role "client" are revoked.

-- ---------------------------------------------------------------------------
-- R1: a client is never a member of the firm
-- ---------------------------------------------------------------------------

create or replace function public.is_member_of_firm(target_firm uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.firm_id = target_firm
      and (
        p.role is distinct from 'client'
        or exists (select 1 from public.firms f where f.id = target_firm and f.owner_id = p.id)
      )
  );
$$;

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
    where m.id = matter_id_param
      and public.is_member_of_firm(m.firm_id)
      and (
        public.is_principal_or_owner(m.firm_id)
        or m.created_by = auth.uid()
        or auth.uid() = any(coalesce(m.assigned_attorneys, '{}'::uuid[]))
      )
  );
$$;

-- Knows a client: owner and principals all, others through a case they may see.
create or replace function public.works_for_client(client_id_param uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.clients c
    where c.id = client_id_param
      and public.is_member_of_firm(c.firm_id)
      and (
        public.is_principal_or_owner(c.firm_id)
        or exists (select 1 from public.matters m where m.client_id = c.id and public.can_see_matter(m.id))
      )
  );
$$;

create or replace function public.client_is_in_firm(client_id_param uuid, firm_id_param uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select client_id_param is null
      or exists (select 1 from public.clients c where c.id = client_id_param and c.firm_id = firm_id_param);
$$;

-- VD001 marks a sentence people may read (see lib/server/public-error.ts).
create or replace function public.protect_client_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.firm_id is not null
     and new.role = 'client'
     and not exists (select 1 from public.firms f where f.id = new.firm_id and f.owner_id = new.id) then
    raise exception 'A client cannot be a member of the firm. Give them access from their client page instead.'
      using errcode = 'VD001';
  end if;
  return new;
end;
$$;

drop trigger if exists protect_client_role on public.profiles;
create trigger protect_client_role
before insert or update of firm_id, role on public.profiles
for each row execute function public.protect_client_role();

update public.firm_invitations set status = 'revoked' where role = 'client' and status = 'pending';

-- ---------------------------------------------------------------------------
-- R2: only those who may invite can read invitations (they carry the token)
-- ---------------------------------------------------------------------------

drop policy if exists "Firm members manage invitations" on public.firm_invitations;
drop policy if exists "Firm members view invitations" on public.firm_invitations;

-- ---------------------------------------------------------------------------
-- R5, R7: clients, cases, invoices, time
-- ---------------------------------------------------------------------------

drop policy if exists "Firm members manage clients" on public.clients;
drop policy if exists "Firm members read clients" on public.clients;
drop policy if exists "Firm members add clients" on public.clients;
drop policy if exists "Firm members update clients" on public.clients;
drop policy if exists "Principals delete clients" on public.clients;
create policy "Firm members read clients" on public.clients
  for select using (public.is_member_of_firm(firm_id));
create policy "Firm members add clients" on public.clients
  for insert with check (public.is_member_of_firm(firm_id));
create policy "Firm members update clients" on public.clients
  for update using (public.is_member_of_firm(firm_id)) with check (public.is_member_of_firm(firm_id));
create policy "Principals delete clients" on public.clients
  for delete using (public.is_principal_or_owner(firm_id));

-- Restrictive: added on top of the existing rules for cases.
drop policy if exists "Case client is in the firm" on public.matters;
drop policy if exists "Changed case client is in the firm" on public.matters;
create policy "Case client is in the firm" on public.matters
  as restrictive for insert with check (public.client_is_in_firm(client_id, firm_id));
create policy "Changed case client is in the firm" on public.matters
  as restrictive for update using (true) with check (public.client_is_in_firm(client_id, firm_id));

-- Old records from before "matters". Nothing in the app reads them as a member.
drop policy if exists "Firm members manage cases" on public.cases;
drop policy if exists "Principals manage cases" on public.cases;
create policy "Principals manage cases" on public.cases
  for all using (public.is_principal_or_owner(firm_id)) with check (public.is_principal_or_owner(firm_id));

drop policy if exists "Firm members manage staff" on public.staff;
drop policy if exists "Firm members read staff" on public.staff;
drop policy if exists "Principals manage staff" on public.staff;
create policy "Firm members read staff" on public.staff
  for select using (public.is_member_of_firm(firm_id));
create policy "Principals manage staff" on public.staff
  for all using (public.is_principal_or_owner(firm_id)) with check (public.is_principal_or_owner(firm_id));

create or replace function public.can_use_invoice(p_firm uuid, p_matter uuid, p_author uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_member_of_firm(p_firm)
     and (p_matter is null or p_author = auth.uid() or public.is_principal_or_owner(p_firm) or public.can_see_matter(p_matter));
$$;

drop policy if exists "Firm members manage invoices" on public.invoices;
drop policy if exists "Case team reads invoices" on public.invoices;
drop policy if exists "Case team adds invoices" on public.invoices;
drop policy if exists "Case team updates invoices" on public.invoices;
drop policy if exists "Principals delete invoices" on public.invoices;
create policy "Case team reads invoices" on public.invoices
  for select using (public.can_use_invoice(firm_id, matter_id, created_by));
create policy "Case team adds invoices" on public.invoices
  for insert with check (
    public.is_member_of_firm(firm_id)
    and (matter_id is null or public.can_see_matter(matter_id))
    and public.client_is_in_firm(client_id, firm_id)
  );
create policy "Case team updates invoices" on public.invoices
  for update using (public.can_use_invoice(firm_id, matter_id, created_by))
  with check (public.can_use_invoice(firm_id, matter_id, created_by) and public.client_is_in_firm(client_id, firm_id));
create policy "Principals delete invoices" on public.invoices
  for delete using (public.is_principal_or_owner(firm_id));

-- Others may record a payment. Everything else about an invoice is for principals.
create or replace function public.protect_invoice()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  open_fields constant text[] := array['amount_paid', 'paid_at', 'status', 'reminder_sent_at', 'updated_at'];
begin
  if public.is_privileged_db_caller() or public.is_principal_or_owner(old.firm_id) then
    return new;
  end if;
  if (to_jsonb(new) - open_fields) is distinct from (to_jsonb(old) - open_fields)
     or (new.status is distinct from old.status and 'void' in (new.status::text, old.status::text)) then
    raise exception 'Only the firm owner or a principal partner can change an invoice.' using errcode = '42501';
  end if;
  return new;
end;
$$;

drop trigger if exists protect_invoice on public.invoices;
create trigger protect_invoice
before update on public.invoices
for each row execute function public.protect_invoice();

create or replace function public.can_use_time(p_firm uuid, p_matter uuid, p_person uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_member_of_firm(p_firm)
     and (p_person = auth.uid() or public.is_principal_or_owner(p_firm) or (p_matter is not null and public.can_see_matter(p_matter)));
$$;

drop policy if exists "Firm members manage time entries" on public.time_entries;
drop policy if exists "Case team reads time" on public.time_entries;
drop policy if exists "Members add their time" on public.time_entries;
drop policy if exists "Case team updates time" on public.time_entries;
drop policy if exists "Own time or principals delete" on public.time_entries;
create policy "Case team reads time" on public.time_entries
  for select using (public.can_use_time(firm_id, matter_id, user_id));
create policy "Members add their time" on public.time_entries
  for insert with check (
    public.is_member_of_firm(firm_id)
    and (user_id = auth.uid() or public.is_principal_or_owner(firm_id))
    and (matter_id is null or public.can_see_matter(matter_id))
  );
create policy "Case team updates time" on public.time_entries
  for update using (public.can_use_time(firm_id, matter_id, user_id))
  with check (public.can_use_time(firm_id, matter_id, user_id));
create policy "Own time or principals delete" on public.time_entries
  for delete using (
    public.is_member_of_firm(firm_id) and (user_id = auth.uid() or public.is_principal_or_owner(firm_id))
  );

-- Billing a colleague's time is allowed, changing what they worked is not.
create or replace function public.protect_time_entry()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  open_fields constant text[] := array['invoice_id', 'updated_at'];
begin
  if public.is_privileged_db_caller() or public.is_principal_or_owner(old.firm_id) then
    return new;
  end if;
  if new.user_id is distinct from old.user_id
     or (old.user_id is distinct from auth.uid()
         and (to_jsonb(new) - open_fields) is distinct from (to_jsonb(old) - open_fields)) then
    raise exception 'Only the person who worked this time, or a principal partner, can change it.' using errcode = '42501';
  end if;
  return new;
end;
$$;

drop trigger if exists protect_time_entry on public.time_entries;
create trigger protect_time_entry
before update on public.time_entries
for each row execute function public.protect_time_entry();

-- ---------------------------------------------------------------------------
-- R6: calendar
-- ---------------------------------------------------------------------------

drop policy if exists "Firm members manage calendar events" on public.calendar_events;
create policy "Firm members manage calendar events" on public.calendar_events
  for all
  using (public.is_member_of_firm(firm_id) and (matter_id is null or public.can_see_matter(matter_id)))
  with check (public.is_member_of_firm(firm_id) and (matter_id is null or public.can_see_matter(matter_id)));

-- ---------------------------------------------------------------------------
-- Notifications are written by the server. People read theirs and mark them read.
-- ---------------------------------------------------------------------------

drop policy if exists "Owner manage notifications" on public.notifications;
drop policy if exists "Firm members read notifications" on public.notifications;
drop policy if exists "People mark notifications read" on public.notifications;
create policy "Firm members read notifications" on public.notifications
  for select using (user_id = auth.uid() or (user_id is null and public.is_member_of_firm(firm_id)));
create policy "People mark notifications read" on public.notifications
  for update using (user_id = auth.uid() or (user_id is null and public.is_member_of_firm(firm_id)))
  with check (user_id = auth.uid() or (user_id is null and public.is_member_of_firm(firm_id)));
revoke insert, update, delete, truncate on public.notifications from anon, authenticated;
grant update (read_at) on public.notifications to authenticated;

-- ---------------------------------------------------------------------------
-- R5: messages with portal clients. The lawyer in the conversation, principals,
-- and whoever works on a case of that client.
-- ---------------------------------------------------------------------------

drop policy if exists "Firm members read client lawyer messages" on public.client_lawyer_messages;
create policy "Firm members read client lawyer messages" on public.client_lawyer_messages
  for select using (
    public.is_member_of_firm(firm_id)
    and (lawyer_profile_id = auth.uid() or public.works_for_client(client_id))
  );

drop policy if exists "Conversation is theirs" on public.client_lawyer_messages;
create policy "Conversation is theirs" on public.client_lawyer_messages
  as restrictive for insert with check (
    public.is_member_of_firm(firm_id)
    and public.client_is_in_firm(client_id, firm_id)
    and (lawyer_profile_id = auth.uid() or public.works_for_client(client_id))
  );

-- ---------------------------------------------------------------------------
-- R3: documents and files
-- ---------------------------------------------------------------------------

-- Allowed updates to documents of hidden cases.
drop policy if exists "Users can update documents ai fields for their firm" on public.documents;

-- A record may only point to a file in its own folder: firm/case/… or
-- firm/clients/…. The server copies files by this path when sending for signing.
create or replace function public.protect_document_path()
returns trigger
language plpgsql
as $$
declare
  folder text := new.firm_id::text || '/' || coalesce(new.matter_id::text, 'clients') || '/';
begin
  if public.is_privileged_db_caller() then
    return new;
  end if;
  if left(new.storage_path, length(folder)) <> folder or new.storage_path like '%..%' then
    raise exception 'This file does not belong here.' using errcode = '42501';
  end if;
  return new;
end;
$$;

drop trigger if exists protect_document_path on public.documents;
create trigger protect_document_path
before insert or update of storage_path on public.documents
for each row execute function public.protect_document_path();

create or replace function public.can_use_case_file(p_path text)
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  parts text[] := string_to_array(p_path, '/');
  uuid_shape constant text := '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$';
begin
  if coalesce(array_length(parts, 1), 0) < 3 or parts[1] !~ uuid_shape then
    return false;
  end if;
  if not public.is_member_of_firm(parts[1]::uuid) then
    return false;
  end if;
  if public.is_principal_or_owner(parts[1]::uuid) or parts[2] = 'clients' then
    return true;
  end if;
  return parts[2] ~ uuid_shape
     and exists (select 1 from public.matters m where m.id = parts[2]::uuid and m.firm_id = parts[1]::uuid)
     and public.can_see_matter(parts[2]::uuid);
end;
$$;

do $$
begin
  if to_regclass('storage.objects') is null then
    return;
  end if;
  drop policy if exists "Firm members can upload files" on storage.objects;
  drop policy if exists "Firm members can read files" on storage.objects;
  drop policy if exists "Firm members can update files" on storage.objects;
  drop policy if exists "Firm members can delete files" on storage.objects;

  create policy "Firm members can upload files" on storage.objects
    for insert to authenticated
    with check (bucket_id = 'case_files' and public.can_use_case_file(name));
  create policy "Firm members can read files" on storage.objects
    for select to authenticated
    using (bucket_id = 'case_files' and public.can_use_case_file(name));
  -- No update rule: files are added once and never replaced.
  -- Members may take back their own upload (when saving its record fails).
  create policy "Firm members can delete files" on storage.objects
    for delete to authenticated
    using (
      bucket_id = 'case_files'
      and public.can_use_case_file(name)
      and (owner = auth.uid() or public.is_principal_or_owner(split_part(name, '/', 1)::uuid))
    );
end;
$$;

-- ---------------------------------------------------------------------------
-- Parts that may not be installed yet
-- ---------------------------------------------------------------------------

create or replace function public.protect_team_message()
returns trigger
language plpgsql
as $$
declare
  open_fields text[] := array['updated_at'];
begin
  if public.is_privileged_db_caller() then
    return new;
  end if;
  if old.sender_id = auth.uid() then
    open_fields := open_fields || array['content'];
  end if;
  if old.recipient_id = auth.uid() then
    open_fields := open_fields || array['is_read', 'read_at'];
  end if;
  if (to_jsonb(new) - open_fields) is distinct from (to_jsonb(old) - open_fields) then
    raise exception 'Not allowed to change this message' using errcode = '42501';
  end if;
  return new;
end;
$$;

do $$
declare
  t text;
begin
  -- R4
  if to_regclass('public.messages') is not null then
    drop policy if exists "Firm members can view messages" on public.messages;
    create policy "Firm members can view messages" on public.messages
      for select using (
        public.is_member_of_firm(firm_id)
        and (recipient_id is null or auth.uid() in (sender_id, recipient_id))
      );
    drop policy if exists "Sender is a member" on public.messages;
    create policy "Sender is a member" on public.messages
      as restrictive for insert with check (public.is_member_of_firm(firm_id));
    drop trigger if exists protect_team_message on public.messages;
    create trigger protect_team_message before update on public.messages
      for each row execute function public.protect_team_message();
  end if;

  if to_regclass('public.audit_logs') is not null then
    drop policy if exists "Users can view audit logs from their firm" on public.audit_logs;
    create policy "Users can view audit logs from their firm" on public.audit_logs
      for select using (public.is_member_of_firm(firm_id));
  end if;

  if to_regclass('public.offices') is not null then
    drop policy if exists "Firm reads offices" on public.offices;
    create policy "Firm reads offices" on public.offices
      for select to authenticated using (public.is_member_of_firm(firm_id));
  end if;

  if to_regclass('public.firm_payment_details') is not null then
    drop policy if exists "Firm reads payment details" on public.firm_payment_details;
    create policy "Firm reads payment details" on public.firm_payment_details
      for select to authenticated using (public.is_member_of_firm(firm_id));
  end if;

  -- The invoice's own rules decide: this looks it up as the person asking.
  foreach t in array array['payment_links', 'payment_claims'] loop
    if to_regclass('public.' || t) is not null then
      execute format('drop policy if exists "Firm reads" on public.%I', t);
      execute format(
        'create policy "Firm reads" on public.%I for select to authenticated using (
           public.is_member_of_firm(firm_id) and exists (select 1 from public.invoices i where i.id = invoice_id))', t);
    end if;
  end loop;

  if to_regclass('public.tasks') is not null then
    create or replace function public.can_use_task(p_firm uuid, p_matter uuid, p_person uuid) returns boolean
    language sql stable security definer set search_path = public as $f$
      select is_member_of_firm(p_firm)
        and (is_principal_or_owner(p_firm) or p_person = auth.uid() or (p_matter is not null and can_see_matter(p_matter)))
    $f$;
    drop policy if exists "Team uses tasks" on public.tasks;
    create policy "Team uses tasks" on public.tasks for all to authenticated
      using (public.can_use_task(firm_id, matter_id, assigned_to) or (created_by = auth.uid() and public.is_member_of_firm(firm_id)))
      with check (
        public.is_member_of_firm(firm_id)
        and (matter_id is null or public.can_see_matter(matter_id))
        and (assigned_to is null or exists (select 1 from public.profiles p where p.id = assigned_to and p.firm_id = tasks.firm_id))
      );
  end if;
end;
$$;

-- Trigger functions are never called directly.
revoke all on function public.protect_client_role() from public, anon, authenticated;
revoke all on function public.protect_invoice() from public, anon, authenticated;
revoke all on function public.protect_time_entry() from public, anon, authenticated;

notify pgrst, 'reload schema';
