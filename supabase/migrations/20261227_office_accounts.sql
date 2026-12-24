-- Accounts, client money, payroll, signing, workflows and payment links
-- (2026-12-27). Safe to run more than once. Changes no existing records.
-- Run the whole file in the Supabase SQL editor.

-- ===========================================================================
-- 1. Offices. A record without an office belongs to the main office.
-- ===========================================================================
create table if not exists public.offices (
  id uuid primary key default gen_random_uuid(),
  firm_id uuid not null references public.firms(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 80),
  created_at timestamptz not null default now(),
  unique (firm_id, name)
);
alter table public.matters add column if not exists office_id uuid references public.offices(id) on delete set null;

-- ===========================================================================
-- 2. The ledger. Double entry: every entry has equal debits and credits, and
--    an entry is never edited or deleted, only reversed by another entry.
-- ===========================================================================
create table if not exists public.ledger_accounts (
  id uuid primary key default gen_random_uuid(),
  firm_id uuid not null references public.firms(id) on delete cascade,
  code text not null check (code ~ '^[0-9]{3,6}$'),
  name text not null check (char_length(trim(name)) between 1 and 80),
  type text not null check (type in ('asset', 'liability', 'equity', 'income', 'expense')),
  -- Accounts the app posts to by itself.
  role text check (role in ('receivable', 'fees', 'sales_tax', 'trust_bank', 'trust_owed', 'salaries', 'salary_tax', 'eobi', 'between_offices')),
  -- Cash and bank accounts, which can receive and pay money.
  is_money boolean not null default false,
  created_at timestamptz not null default now(),
  unique (firm_id, code)
);
create unique index if not exists ledger_accounts_role_idx on public.ledger_accounts (firm_id, role) where role is not null;

create table if not exists public.ledger_settings (
  firm_id uuid primary key references public.firms(id) on delete cascade,
  -- Where invoice payments arrive.
  receipts_account_id uuid not null references public.ledger_accounts(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.journal_entries (
  id uuid primary key default gen_random_uuid(),
  firm_id uuid not null references public.firms(id) on delete cascade,
  entry_no bigint generated always as identity,
  entry_date date not null,
  description text not null check (char_length(trim(description)) between 1 and 300),
  source text not null default 'manual' check (source in ('manual', 'transfer', 'invoice', 'invoice_payment', 'trust', 'payroll')),
  source_id uuid,
  office_id uuid references public.offices(id) on delete restrict deferrable initially deferred,
  client_id uuid references public.clients(id) on delete set null,
  matter_id uuid references public.matters(id) on delete set null,
  reverses_id uuid unique references public.journal_entries(id) on delete cascade,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists journal_entries_firm_idx on public.journal_entries (firm_id, entry_date desc, entry_no desc);
create index if not exists journal_entries_source_idx on public.journal_entries (source_id) where source_id is not null;
create index if not exists journal_entries_client_idx on public.journal_entries (client_id) where client_id is not null;

create table if not exists public.journal_lines (
  id bigint generated always as identity primary key,
  entry_id uuid not null references public.journal_entries(id) on delete cascade,
  firm_id uuid not null references public.firms(id) on delete cascade,
  account_id uuid not null references public.ledger_accounts(id) on delete cascade,
  debit numeric(14,2) not null default 0 check (debit >= 0),
  credit numeric(14,2) not null default 0 check (credit >= 0),
  check ((debit > 0) <> (credit > 0))
);
create index if not exists journal_lines_entry_idx on public.journal_lines (entry_id);
create index if not exists journal_lines_account_idx on public.journal_lines (account_id);

-- ===========================================================================
-- 3. Payroll
-- ===========================================================================
create table if not exists public.payroll_employees (
  id uuid primary key default gen_random_uuid(),
  firm_id uuid not null references public.firms(id) on delete cascade,
  office_id uuid references public.offices(id) on delete set null,
  name text not null check (char_length(trim(name)) between 1 and 120),
  designation text check (char_length(designation) <= 80),
  salary numeric(12,2) not null check (salary > 0),
  allowances numeric(12,2) not null default 0 check (allowances >= 0),
  income_tax numeric(12,2) not null default 0 check (income_tax >= 0),
  eobi_employee numeric(12,2) not null default 0 check (eobi_employee >= 0),
  eobi_employer numeric(12,2) not null default 0 check (eobi_employer >= 0),
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.payroll_runs (
  id uuid primary key default gen_random_uuid(),
  firm_id uuid not null references public.firms(id) on delete cascade,
  month date not null check (extract(day from month) = 1),
  paid_on date not null,
  account_id uuid not null references public.ledger_accounts(id) on delete cascade,
  cancelled_at timestamptz,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create table if not exists public.payslips (
  id uuid primary key default gen_random_uuid(),
  run_id uuid not null references public.payroll_runs(id) on delete cascade,
  firm_id uuid not null references public.firms(id) on delete cascade,
  employee_id uuid references public.payroll_employees(id) on delete set null,
  office_id uuid references public.offices(id) on delete set null,
  month date not null,
  name text not null,
  designation text,
  salary numeric(12,2) not null check (salary >= 0),
  allowances numeric(12,2) not null default 0 check (allowances >= 0),
  bonus numeric(12,2) not null default 0 check (bonus >= 0),
  income_tax numeric(12,2) not null default 0 check (income_tax >= 0),
  eobi_employee numeric(12,2) not null default 0 check (eobi_employee >= 0),
  eobi_employer numeric(12,2) not null default 0 check (eobi_employer >= 0),
  deduction numeric(12,2) not null default 0 check (deduction >= 0),
  net numeric(12,2) generated always as (salary + allowances + bonus - income_tax - eobi_employee - deduction) stored,
  cancelled boolean not null default false,
  check (salary + allowances + bonus - income_tax - eobi_employee - deduction >= 0)
);
-- Nobody is paid twice for one month.
create unique index if not exists payslips_once_a_month on public.payslips (employee_id, month) where not cancelled;
create index if not exists payslips_run_idx on public.payslips (run_id);

-- ===========================================================================
-- 4. Who may read what. Owner and principal partners see money. Everything in
--    the ledger is written by the functions below, never directly.
-- ===========================================================================
do $$
declare t text;
begin
  foreach t in array array['ledger_accounts', 'ledger_settings', 'journal_entries', 'journal_lines', 'payroll_runs', 'payslips'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "Principals read" on public.%I', t);
    execute format('create policy "Principals read" on public.%I for select to authenticated using ((select public.is_principal_or_owner(firm_id)))', t);
    execute format('revoke insert, update, delete, truncate on public.%I from anon, authenticated', t);
  end loop;
end $$;

alter table public.offices enable row level security;
drop policy if exists "Firm reads offices" on public.offices;
create policy "Firm reads offices" on public.offices for select to authenticated
  using (firm_id = (select p.firm_id from public.profiles p where p.id = auth.uid()));
drop policy if exists "Principals add offices" on public.offices;
create policy "Principals add offices" on public.offices for insert to authenticated with check (public.is_principal_or_owner(firm_id));
drop policy if exists "Principals rename offices" on public.offices;
create policy "Principals rename offices" on public.offices for update to authenticated
  using (public.is_principal_or_owner(firm_id)) with check (public.is_principal_or_owner(firm_id));

alter table public.payroll_employees enable row level security;
drop policy if exists "Principals manage employees" on public.payroll_employees;
create policy "Principals manage employees" on public.payroll_employees for all to authenticated
  using (public.is_principal_or_owner(firm_id))
  with check (
    public.is_principal_or_owner(firm_id)
    and (office_id is null or exists (select 1 from public.offices o where o.id = office_id and o.firm_id = payroll_employees.firm_id))
  );

-- ===========================================================================
-- 5. Ledger functions
-- ===========================================================================
create or replace function public.pakistan_today() returns date language sql stable
as $$ select (now() at time zone 'Asia/Karachi')::date $$;

create or replace function public.ledger_role(p_firm uuid, p_role text) returns uuid
language sql stable security definer set search_path = public
as $$ select id from ledger_accounts where firm_id = p_firm and role = p_role $$;

-- The firm of the signed-in owner or principal partner. Stops everyone else.
create or replace function public.ledger_firm() returns uuid
language plpgsql stable security definer set search_path = public as $$
declare v_firm uuid;
begin
  select firm_id into v_firm from profiles where id = auth.uid();
  if v_firm is null or not is_principal_or_owner(v_firm) then
    raise exception 'Only the firm owner or a principal partner can do this.' using errcode = '42501';
  end if;
  return v_firm;
end $$;

-- The only way into the ledger. Lines: [{"account": uuid, "debit": n, "credit": n}]
create or replace function public.ledger_post(
  p_firm uuid, p_date date, p_description text, p_lines jsonb, p_source text default 'manual',
  p_source_id uuid default null, p_office uuid default null, p_client uuid default null,
  p_matter uuid default null, p_reverses uuid default null
) returns uuid language plpgsql security definer set search_path = public as $$
declare v_id uuid; v_debit numeric; v_credit numeric; v_lines int; v_known int;
begin
  if p_date is null or p_date < date '2000-01-01' or p_date > pakistan_today() then
    raise exception 'The date cannot be in the future.' using errcode = 'P0001';
  end if;
  select count(*), coalesce(sum(debit), 0), coalesce(sum(credit), 0),
         count(*) filter (where exists (select 1 from ledger_accounts a where a.id = l.account and a.firm_id = p_firm))
    into v_lines, v_debit, v_credit, v_known
    from (select (x->>'account')::uuid account, round(coalesce((x->>'debit')::numeric, 0), 2) debit, round(coalesce((x->>'credit')::numeric, 0), 2) credit
          from jsonb_array_elements(p_lines) x) l;
  if v_lines < 2 or v_known <> v_lines then raise exception 'Choose an account for every line.' using errcode = 'P0001'; end if;
  if v_debit <> v_credit or v_debit <= 0 then raise exception 'Debits and credits must be equal.' using errcode = 'P0001'; end if;
  if p_office is not null and not exists (select 1 from offices where id = p_office and firm_id = p_firm) then raise exception 'This office was not found.' using errcode = 'P0001'; end if;
  if p_client is not null and not exists (select 1 from clients where id = p_client and firm_id = p_firm) then raise exception 'This client was not found.' using errcode = 'P0001'; end if;

  insert into journal_entries (firm_id, entry_date, description, source, source_id, office_id, client_id, matter_id, reverses_id, created_by)
  values (p_firm, p_date, left(trim(p_description), 300), p_source, p_source_id, p_office, p_client, p_matter, p_reverses,
          (select id from profiles where id = auth.uid()))
  returning id into v_id;
  insert into journal_lines (entry_id, firm_id, account_id, debit, credit)
  select v_id, p_firm, (x->>'account')::uuid, round(coalesce((x->>'debit')::numeric, 0), 2), round(coalesce((x->>'credit')::numeric, 0), 2)
  from jsonb_array_elements(p_lines) x;
  return v_id;
end $$;

-- A debit when the amount is positive, a credit when it is negative.
create or replace function public.ledger_line(p_account uuid, p_amount numeric) returns jsonb language sql immutable
as $$ select case when p_amount = 0 then '[]'::jsonb else jsonb_build_array(jsonb_build_object('account', p_account,
  'debit', greatest(p_amount, 0), 'credit', greatest(-p_amount, 0))) end $$;

-- Brings the ledger in step with one invoice by posting only the difference.
create or replace function public.ledger_sync_invoice(p_invoice uuid, p_removed boolean default false) returns void
language plpgsql security definer set search_path = public as $$
declare
  inv record; v_receipts uuid; v_ar uuid; v_office uuid; o record; a record;
  v_counts boolean; v_total numeric; v_tax numeric; v_paid numeric; v_left numeric; v_take numeric; v_date date;
begin
  select i.*, m.office_id into inv from invoices i left join matters m on m.id = i.matter_id where i.id = p_invoice;
  if not found then return; end if;
  select receipts_account_id into v_receipts from ledger_settings where firm_id = inv.firm_id;
  if v_receipts is null then return; end if;
  perform pg_advisory_xact_lock(hashtextextended('invoice:' || p_invoice, 0));

  v_ar := ledger_role(inv.firm_id, 'receivable');
  v_counts := not p_removed and inv.status::text not in ('draft', 'void');
  for o in
    select office_id from journal_entries where source_id = p_invoice and source in ('invoice', 'invoice_payment')
    union select inv.office_id
  loop
    v_office := o.office_id;
    -- What was charged
    select coalesce(sum(l.debit - l.credit) filter (where l.account_id = v_ar), 0),
           coalesce(sum(l.credit - l.debit) filter (where l.account_id = ledger_role(inv.firm_id, 'sales_tax')), 0)
      into v_total, v_tax
      from journal_entries e join journal_lines l on l.entry_id = e.id
      where e.source_id = p_invoice and e.source = 'invoice' and e.office_id is not distinct from v_office;
    v_date := case when v_total = 0 then least(inv.issue_date, pakistan_today()) else pakistan_today() end;
    if v_counts and v_office is not distinct from inv.office_id then
      v_total := inv.total_amount - v_total; v_tax := least(inv.tax_amount, inv.total_amount) - v_tax;
    else v_total := -v_total; v_tax := -v_tax; end if;
    if v_total <> 0 or v_tax <> 0 then
      perform ledger_post(inv.firm_id, v_date, 'Invoice ' || inv.invoice_number,
        ledger_line(v_ar, v_total) || ledger_line(ledger_role(inv.firm_id, 'fees'), -(v_total - v_tax)) || ledger_line(ledger_role(inv.firm_id, 'sales_tax'), -v_tax),
        'invoice', p_invoice, v_office, inv.client_id, inv.matter_id);
    end if;
    -- What was paid
    select coalesce(sum(l.credit - l.debit), 0) into v_paid
      from journal_entries e join journal_lines l on l.entry_id = e.id
      where e.source_id = p_invoice and e.source = 'invoice_payment' and l.account_id = v_ar and e.office_id is not distinct from v_office;
    v_paid := (case when v_counts and v_office is not distinct from inv.office_id then inv.amount_paid else 0 end) - v_paid;
    if v_paid > 0 then
      v_date := least(coalesce((inv.paid_at at time zone 'Asia/Karachi')::date, pakistan_today()), pakistan_today());
      perform ledger_post(inv.firm_id, v_date, 'Payment for invoice ' || inv.invoice_number,
        ledger_line(v_receipts, v_paid) || ledger_line(v_ar, -v_paid), 'invoice_payment', p_invoice, v_office, inv.client_id, inv.matter_id);
    elsif v_paid < 0 then
      -- Take it back from the accounts it went into.
      v_left := -v_paid;
      for a in
        select l.account_id, sum(l.debit - l.credit) amount
        from journal_entries e join journal_lines l on l.entry_id = e.id
        where e.source_id = p_invoice and e.source = 'invoice_payment' and l.account_id <> v_ar and e.office_id is not distinct from v_office
        group by l.account_id having sum(l.debit - l.credit) > 0 order by max(e.entry_no) desc
      loop
        exit when v_left <= 0;
        v_take := least(v_left, a.amount); v_left := v_left - v_take;
        perform ledger_post(inv.firm_id, pakistan_today(), 'Payment removed from invoice ' || inv.invoice_number,
          ledger_line(v_ar, v_take) || ledger_line(a.account_id, -v_take), 'invoice_payment', p_invoice, v_office, inv.client_id, inv.matter_id);
      end loop;
    end if;
  end loop;
end $$;

create or replace function public.ledger_invoice_changed() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'DELETE' then
    -- When the whole firm is being deleted there is no ledger left to correct.
    if exists (select 1 from firms where id = old.firm_id) then perform ledger_sync_invoice(old.id, true); end if;
    return old;
  end if;
  perform ledger_sync_invoice(new.id);
  return new;
end $$;
drop trigger if exists ledger_invoice_saved on public.invoices;
create trigger ledger_invoice_saved after insert or update of status, total_amount, tax_amount, amount_paid, matter_id on public.invoices
  for each row execute function public.ledger_invoice_changed();
drop trigger if exists ledger_invoice_removed on public.invoices;
create trigger ledger_invoice_removed before delete on public.invoices for each row execute function public.ledger_invoice_changed();

create or replace function public.ledger_matter_office_changed() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.office_id is not null and not exists (select 1 from offices where id = new.office_id and firm_id = new.firm_id) then
    raise exception 'This office was not found.' using errcode = 'P0001';
  end if;
  if tg_op = 'UPDATE' then perform ledger_sync_invoice(i.id) from invoices i where i.matter_id = new.id; end if;
  return new;
end $$;
drop trigger if exists ledger_matter_office on public.matters;
create trigger ledger_matter_office after update of office_id on public.matters
  for each row when (old.office_id is distinct from new.office_id) execute function public.ledger_matter_office_changed();
drop trigger if exists ledger_matter_office_new on public.matters;
create trigger ledger_matter_office_new after insert on public.matters
  for each row when (new.office_id is not null) execute function public.ledger_matter_office_changed();

-- Creates the accounts a law office needs and brings in the invoices so far.
create or replace function public.ledger_start() returns void
language plpgsql security definer set search_path = public as $$
declare v_firm uuid := ledger_firm();
begin
  perform pg_advisory_xact_lock(hashtextextended('ledger:' || v_firm, 0));
  if exists (select 1 from ledger_settings where firm_id = v_firm) then return; end if;
  insert into ledger_accounts (firm_id, code, name, type, role, is_money)
  select v_firm, * from (values
    ('1000', 'Cash', 'asset', null, true),
    ('1010', 'Bank', 'asset', null, true),
    ('1100', 'Fees clients owe', 'asset', 'receivable', false),
    ('1200', 'Client money bank account', 'asset', 'trust_bank', false),
    ('1300', 'Office equipment', 'asset', null, false),
    ('1900', 'Between offices', 'asset', 'between_offices', false),
    ('2000', 'Bills to pay', 'liability', null, false),
    ('2100', 'Sales tax to pay', 'liability', 'sales_tax', false),
    ('2200', 'Client money held', 'liability', 'trust_owed', false),
    ('2300', 'Salary tax to pay', 'liability', 'salary_tax', false),
    ('2310', 'EOBI to pay', 'liability', 'eobi', false),
    ('2400', 'Loans', 'liability', null, false),
    ('3000', 'Owner''s capital', 'equity', null, false),
    ('3100', 'Owner''s drawings', 'equity', null, false),
    ('4000', 'Professional fees', 'income', 'fees', false),
    ('4900', 'Other income', 'income', null, false),
    ('5000', 'Salaries', 'expense', 'salaries', false),
    ('5100', 'Rent', 'expense', null, false),
    ('5200', 'Electricity, phone and internet', 'expense', null, false),
    ('5300', 'Court fees and stamps', 'expense', null, false),
    ('5400', 'Travel', 'expense', null, false),
    ('5500', 'Books and software', 'expense', null, false),
    ('5600', 'Printing and stationery', 'expense', null, false),
    ('5900', 'Other expenses', 'expense', null, false)
  ) as chart(code, name, type, role, is_money);
  insert into ledger_settings (firm_id, receipts_account_id)
  select v_firm, id from ledger_accounts where firm_id = v_firm and code = '1010';
  perform ledger_sync_invoice(i.id) from (select id from invoices where firm_id = v_firm order by issue_date, created_at) i;
end $$;

create or replace function public.ledger_add_account(p_code text, p_name text, p_type text, p_is_money boolean) returns void
language plpgsql security definer set search_path = public as $$
declare v_firm uuid := ledger_firm();
begin
  insert into ledger_accounts (firm_id, code, name, type, is_money) values (v_firm, trim(p_code), trim(p_name), p_type, p_is_money and p_type = 'asset');
exception when unique_violation then raise exception 'This account number is already used.' using errcode = 'P0001';
end $$;

create or replace function public.ledger_set_receipts(p_account uuid) returns void
language plpgsql security definer set search_path = public as $$
declare v_firm uuid := ledger_firm();
begin
  update ledger_settings set receipts_account_id = p_account
  where firm_id = v_firm and exists (select 1 from ledger_accounts where id = p_account and firm_id = v_firm and is_money);
  if not found then raise exception 'Choose a cash or bank account.' using errcode = 'P0001'; end if;
end $$;

-- An entry written by a person. Accounts the app keeps in step are refused.
create or replace function public.ledger_add_entry(p_date date, p_description text, p_lines jsonb, p_office uuid default null) returns uuid
language plpgsql security definer set search_path = public as $$
declare v_firm uuid := ledger_firm();
begin
  if exists (select 1 from jsonb_array_elements(p_lines) x join ledger_accounts a on a.id = (x->>'account')::uuid
             where a.role in ('receivable', 'trust_bank', 'trust_owed', 'between_offices')) then
    raise exception 'This account is kept by the app. Use an invoice, client money or a transfer instead.' using errcode = 'P0001';
  end if;
  return ledger_post(v_firm, p_date, p_description, p_lines, 'manual', null, p_office);
end $$;

create or replace function public.ledger_transfer(p_date date, p_description text, p_amount numeric, p_from uuid, p_to uuid,
  p_from_office uuid default null, p_to_office uuid default null) returns void
language plpgsql security definer set search_path = public as $$
declare v_firm uuid := ledger_firm(); v_between uuid; v_pair uuid := gen_random_uuid();
begin
  if (select count(*) from ledger_accounts where id in (p_from, p_to) and firm_id = v_firm and is_money) <> (case when p_from = p_to then 1 else 2 end) then
    raise exception 'Choose a cash or bank account.' using errcode = 'P0001';
  end if;
  if p_from_office is not distinct from p_to_office then
    if p_from = p_to then raise exception 'Choose two different accounts.' using errcode = 'P0001'; end if;
    perform ledger_post(v_firm, p_date, p_description, ledger_line(p_to, p_amount) || ledger_line(p_from, -p_amount), 'transfer', v_pair, p_from_office);
  else
    -- One entry per office. The two halves cancel out in the combined accounts.
    v_between := ledger_role(v_firm, 'between_offices');
    perform ledger_post(v_firm, p_date, p_description, ledger_line(v_between, p_amount) || ledger_line(p_from, -p_amount), 'transfer', v_pair, p_from_office);
    perform ledger_post(v_firm, p_date, p_description, ledger_line(p_to, p_amount) || ledger_line(v_between, -p_amount), 'transfer', v_pair, p_to_office);
  end if;
end $$;

-- Client money held in one office.
create or replace function public.trust_balance(p_client uuid, p_office uuid) returns numeric
language sql stable security definer set search_path = public as $$
  select coalesce(sum(l.credit - l.debit), 0)
  from journal_entries e join journal_lines l on l.entry_id = e.id join ledger_accounts a on a.id = l.account_id and a.role = 'trust_owed'
  where e.client_id = p_client and e.office_id is not distinct from p_office
$$;

-- receive: from the client. pay_out: to the client or for them. to_fees: pays one of the client's invoices.
create or replace function public.trust_move(p_kind text, p_client uuid, p_amount numeric, p_date date, p_description text,
  p_office uuid default null, p_matter uuid default null, p_invoice uuid default null) returns void
language plpgsql security definer set search_path = public as $$
declare v_firm uuid := ledger_firm(); v_bank uuid; v_owed uuid; v_sign int; inv record;
begin
  if p_kind not in ('receive', 'pay_out', 'to_fees') or p_amount is null or round(p_amount, 2) <= 0 then
    raise exception 'Enter an amount greater than zero.' using errcode = 'P0001';
  end if;
  if p_client is null then raise exception 'This client was not found.' using errcode = 'P0001'; end if;
  if p_matter is not null and not exists (select 1 from matters where id = p_matter and firm_id = v_firm and client_id = p_client) then
    raise exception 'This case was not found.' using errcode = 'P0001';
  end if;
  v_bank := ledger_role(v_firm, 'trust_bank'); v_owed := ledger_role(v_firm, 'trust_owed');
  if v_bank is null then raise exception 'Set up the accounts first.' using errcode = 'P0001'; end if;
  perform pg_advisory_xact_lock(hashtextextended('trust:' || p_client, 0));
  if p_kind <> 'receive' and trust_balance(p_client, p_office) < round(p_amount, 2) then
    raise exception 'You hold less than this for the client.' using errcode = 'P0001';
  end if;
  v_sign := case when p_kind = 'receive' then 1 else -1 end;
  if p_kind = 'to_fees' then
    select * into inv from invoices where id = p_invoice and firm_id = v_firm and client_id = p_client for update;
    if not found or inv.status::text not in ('sent', 'overdue') then raise exception 'Choose an unpaid invoice of this client.' using errcode = 'P0001'; end if;
    if round(p_amount, 2) > inv.total_amount - inv.amount_paid then raise exception 'This is more than the invoice still needs.' using errcode = 'P0001'; end if;
  end if;
  perform ledger_post(v_firm, p_date, p_description, ledger_line(v_bank, v_sign * round(p_amount, 2)) || ledger_line(v_owed, -v_sign * round(p_amount, 2)),
    'trust', p_invoice, p_office, p_client, p_matter);
  if p_kind = 'to_fees' then
    update invoices set amount_paid = inv.amount_paid + round(p_amount, 2),
      status = case when inv.amount_paid + round(p_amount, 2) >= inv.total_amount then 'paid'::invoice_status else inv.status end,
      paid_at = case when inv.amount_paid + round(p_amount, 2) >= inv.total_amount then now() else null end
    where id = inv.id;
  end if;
end $$;

-- A mistake is corrected with an opposite entry, so the history stays whole.
create or replace function public.ledger_reverse(p_entry uuid) returns void
language plpgsql security definer set search_path = public as $$
declare v_firm uuid := ledger_firm(); e record; r record;
begin
  select * into e from journal_entries where id = p_entry and firm_id = v_firm;
  if not found then raise exception 'This entry was not found.' using errcode = 'P0001'; end if;
  if e.source in ('invoice', 'invoice_payment') then raise exception 'Change the invoice instead. The accounts follow it.' using errcode = 'P0001'; end if;
  if e.source = 'payroll' then raise exception 'Cancel the salaries on the payroll page instead.' using errcode = 'P0001'; end if;
  if e.source = 'trust' and e.source_id is not null then raise exception 'This money paid an invoice. Correct it on the invoice, then receive the money again.' using errcode = 'P0001'; end if;
  if e.reverses_id is not null then raise exception 'This entry is already a correction.' using errcode = 'P0001'; end if;
  if e.client_id is not null then perform pg_advisory_xact_lock(hashtextextended('trust:' || e.client_id, 0)); end if;
  -- Both halves of a transfer between offices are reversed together.
  for r in select * from journal_entries where firm_id = v_firm and (id = p_entry or (e.source = 'transfer' and source = 'transfer' and source_id = e.source_id and reverses_id is null)) loop
    if exists (select 1 from journal_entries where reverses_id = r.id) then raise exception 'This entry was already reversed.' using errcode = 'P0001'; end if;
    perform ledger_post(v_firm, pakistan_today(), 'Correction: ' || r.description,
      (select jsonb_agg(jsonb_build_object('account', account_id, 'debit', credit, 'credit', debit)) from journal_lines where entry_id = r.id),
      r.source, r.source_id, r.office_id, r.client_id, r.matter_id, r.id);
  end loop;
  if e.source = 'trust' and trust_balance(e.client_id, e.office_id) < 0 then
    raise exception 'You hold less than this for the client.' using errcode = 'P0001';
  end if;
end $$;

-- Totals per account. p_office: 'all' (combined), 'main', or an office id.
create or replace function public.ledger_totals(p_from date, p_to date, p_office text default 'all')
returns table (account_id uuid, before numeric, debit numeric, credit numeric)
language sql stable security definer set search_path = public as $$
  select l.account_id,
    coalesce(sum(l.debit - l.credit) filter (where e.entry_date < p_from), 0),
    coalesce(sum(l.debit) filter (where e.entry_date >= p_from), 0),
    coalesce(sum(l.credit) filter (where e.entry_date >= p_from), 0)
  from journal_entries e join journal_lines l on l.entry_id = e.id
  where e.firm_id = ledger_firm() and e.entry_date <= p_to
    and (p_office = 'all' or (p_office = 'main' and e.office_id is null) or e.office_id::text = p_office)
  group by l.account_id
$$;

create or replace function public.trust_balances() returns table (client_id uuid, office_id uuid, balance numeric)
language sql stable security definer set search_path = public as $$
  select e.client_id, e.office_id, sum(l.credit - l.debit)
  from journal_entries e join journal_lines l on l.entry_id = e.id join ledger_accounts a on a.id = l.account_id and a.role = 'trust_owed'
  where e.firm_id = ledger_firm() group by e.client_id, e.office_id having sum(l.credit - l.debit) <> 0
$$;

-- A client whose money you hold cannot be deleted.
create or replace function public.protect_trust_client() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from firms where id = old.firm_id) and exists (
    select 1 from journal_entries e join journal_lines l on l.entry_id = e.id join ledger_accounts a on a.id = l.account_id and a.role = 'trust_owed'
    where e.client_id = old.id group by e.office_id having sum(l.credit - l.debit) <> 0
  ) then raise exception 'You still hold money for this client.' using errcode = 'P0001'; end if;
  return old;
end $$;
drop trigger if exists protect_trust_client on public.clients;
create trigger protect_trust_client before delete on public.clients for each row execute function public.protect_trust_client();

-- ===========================================================================
-- 6. Payroll functions
-- ===========================================================================
-- Slips: [{"employee": uuid, "salary": n, "allowances": n, "bonus": n, "income_tax": n, "eobi_employee": n, "eobi_employer": n, "deduction": n}]
create or replace function public.payroll_pay(p_month date, p_paid_on date, p_account uuid, p_slips jsonb) returns uuid
language plpgsql security definer set search_path = public as $$
declare v_firm uuid := ledger_firm(); v_run uuid; v_count int; g record;
begin
  if not exists (select 1 from ledger_accounts where id = p_account and firm_id = v_firm and is_money) then
    raise exception 'Choose a cash or bank account.' using errcode = 'P0001';
  end if;
  insert into payroll_runs (firm_id, month, paid_on, account_id, created_by)
  values (v_firm, date_trunc('month', p_month)::date, p_paid_on, p_account, auth.uid()) returning id into v_run;
  begin
    insert into payslips (run_id, firm_id, employee_id, office_id, month, name, designation, salary, allowances, bonus, income_tax, eobi_employee, eobi_employer, deduction)
    select v_run, v_firm, e.id, e.office_id, date_trunc('month', p_month)::date, e.name, e.designation,
      s.salary, coalesce(s.allowances, 0), coalesce(s.bonus, 0), coalesce(s.income_tax, 0), coalesce(s.eobi_employee, 0), coalesce(s.eobi_employer, 0), coalesce(s.deduction, 0)
    from jsonb_to_recordset(p_slips) as s(employee uuid, salary numeric, allowances numeric, bonus numeric, income_tax numeric, eobi_employee numeric, eobi_employer numeric, deduction numeric)
    join payroll_employees e on e.id = s.employee and e.firm_id = v_firm and e.active;
    get diagnostics v_count = row_count;
  exception
    when unique_violation then raise exception 'Someone in this list was already paid for this month.' using errcode = 'P0001';
    when check_violation then raise exception 'Deductions cannot be more than the salary.' using errcode = 'P0001';
  end;
  if v_count = 0 or v_count <> jsonb_array_length(p_slips) then raise exception 'Choose at least one person to pay.' using errcode = 'P0001'; end if;
  for g in select office_id, sum(salary + allowances + bonus - deduction) wages, sum(income_tax) tax, sum(eobi_employee) ee, sum(eobi_employer) er, sum(net) net
           from payslips where run_id = v_run group by office_id loop
    perform ledger_post(v_firm, p_paid_on, 'Salaries for ' || to_char(p_month, 'FMMonth YYYY'),
      ledger_line(ledger_role(v_firm, 'salaries'), g.wages + g.er) || ledger_line(ledger_role(v_firm, 'salary_tax'), -g.tax)
        || ledger_line(ledger_role(v_firm, 'eobi'), -(g.ee + g.er)) || ledger_line(p_account, -g.net),
      'payroll', v_run, g.office_id);
  end loop;
  return v_run;
end $$;

create or replace function public.payroll_cancel(p_run uuid) returns void
language plpgsql security definer set search_path = public as $$
declare v_firm uuid := ledger_firm(); e record;
begin
  update payroll_runs set cancelled_at = now() where id = p_run and firm_id = v_firm and cancelled_at is null;
  if not found then raise exception 'These salaries were already cancelled.' using errcode = 'P0001'; end if;
  update payslips set cancelled = true where run_id = p_run;
  for e in select * from journal_entries where source = 'payroll' and source_id = p_run and reverses_id is null loop
    perform ledger_post(v_firm, pakistan_today(), 'Correction: ' || e.description,
      (select jsonb_agg(jsonb_build_object('account', account_id, 'debit', credit, 'credit', debit)) from journal_lines where entry_id = e.id),
      'payroll', p_run, e.office_id, null, null, e.id);
  end loop;
end $$;

-- ===========================================================================
-- 7. Who may run what. Internal functions are closed to everyone; the others
--    check for the owner or a principal partner themselves.
-- ===========================================================================
do $$
declare f record;
begin
  for f in
    select p.oid::regprocedure as signature, p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname ~ '^(ledger_|trust_|payroll_|protect_trust_client)'
  loop
    execute format('revoke all on function %s from public, anon, authenticated', f.signature);
    if f.proname in ('ledger_start', 'ledger_add_account', 'ledger_set_receipts', 'ledger_add_entry', 'ledger_transfer', 'ledger_reverse',
                     'ledger_totals', 'trust_move', 'trust_balances', 'payroll_pay', 'payroll_cancel') then
      execute format('grant execute on function %s to authenticated', f.signature);
    end if;
  end loop;
end $$;

-- ===========================================================================
-- 8. Signing. The server writes these records; the firm can only read them.
-- ===========================================================================
create table if not exists public.signature_requests (
  id uuid primary key default gen_random_uuid(),
  firm_id uuid not null references public.firms(id) on delete cascade,
  matter_id uuid not null references public.matters(id) on delete cascade,
  created_by uuid references public.profiles(id) on delete set null,
  access_token text not null unique check (char_length(access_token) >= 32),
  title text not null check (char_length(trim(title)) between 1 and 160),
  -- The words to sign, or a PDF from the case.
  body text check (char_length(body) <= 30000),
  storage_path text,
  file_name text,
  -- Fingerprint of exactly what was sent. Checked again when it is signed.
  content_sha256 text not null check (content_sha256 ~ '^[0-9a-f]{64}$'),
  signer_name text not null check (char_length(trim(signer_name)) between 1 and 120),
  signer_email text,
  status text not null default 'sent' check (status in ('sent', 'signed', 'declined', 'cancelled')),
  expires_at timestamptz not null,
  viewed_at timestamptz,
  finished_at timestamptz,
  signed_name text,
  signature_image text check (char_length(signature_image) <= 200000),
  signed_ip text,
  signed_device text,
  decline_reason text check (char_length(decline_reason) <= 500),
  created_at timestamptz not null default now(),
  check ((body is null) <> (storage_path is null)),
  check (status <> 'signed' or (signed_name is not null and finished_at is not null))
);
create index if not exists signature_requests_matter_idx on public.signature_requests (matter_id, created_at desc);
alter table public.signature_requests enable row level security;
revoke insert, update, delete, truncate on public.signature_requests from anon, authenticated;
drop policy if exists "Case team reads signatures" on public.signature_requests;
create policy "Case team reads signatures" on public.signature_requests for select to authenticated using (public.can_see_matter(matter_id));

-- ===========================================================================
-- 9. Tasks and automatic steps
-- ===========================================================================
create table if not exists public.workflows (
  id uuid primary key default gen_random_uuid(),
  firm_id uuid not null references public.firms(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 80),
  event text not null check (event in ('case_opened', 'case_status', 'hearing_soon', 'invoice_overdue')),
  -- The new status, for case_status.
  event_value text,
  -- Days before a hearing, or days after a due date.
  days integer not null default 1 check (days between 0 and 60),
  action text not null check (action in ('add_tasks', 'notify_team', 'email_client')),
  -- [{"title": text, "days": n}]
  tasks jsonb not null default '[]' check (jsonb_typeof(tasks) = 'array' and jsonb_array_length(tasks) <= 20),
  message text check (char_length(message) <= 1000),
  active boolean not null default true,
  active_since timestamptz not null default now(),
  created_at timestamptz not null default now(),
  check (action <> 'email_client' or event in ('hearing_soon', 'invoice_overdue')),
  check (event <> 'case_status' or event_value is not null)
);
create index if not exists workflows_firm_idx on public.workflows (firm_id) where active;

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  firm_id uuid not null references public.firms(id) on delete cascade,
  matter_id uuid references public.matters(id) on delete cascade,
  title text not null check (char_length(trim(title)) between 1 and 200),
  due_on date,
  assigned_to uuid references public.profiles(id) on delete set null,
  workflow_id uuid references public.workflows(id) on delete set null,
  done_at timestamptz,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists tasks_firm_open_idx on public.tasks (firm_id, due_on) where done_at is null;
create index if not exists tasks_matter_idx on public.tasks (matter_id);

-- Each step happens once per case, hearing or invoice.
create table if not exists public.workflow_runs (
  workflow_id uuid not null references public.workflows(id) on delete cascade,
  subject text not null,
  ran_at timestamptz not null default now(),
  primary key (workflow_id, subject)
);
alter table public.workflow_runs enable row level security;
revoke all on public.workflow_runs from anon, authenticated;

alter table public.workflows enable row level security;
drop policy if exists "Principals manage workflows" on public.workflows;
create policy "Principals manage workflows" on public.workflows for all to authenticated
  using (public.is_principal_or_owner(firm_id)) with check (public.is_principal_or_owner(firm_id));

create or replace function public.can_use_task(p_firm uuid, p_matter uuid, p_person uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and firm_id = p_firm)
    and (is_principal_or_owner(p_firm) or p_person = auth.uid() or (p_matter is not null and can_see_matter(p_matter)))
$$;
alter table public.tasks enable row level security;
drop policy if exists "Team uses tasks" on public.tasks;
create policy "Team uses tasks" on public.tasks for all to authenticated
  using (public.can_use_task(firm_id, matter_id, assigned_to) or created_by = auth.uid())
  with check (
    firm_id = (select p.firm_id from public.profiles p where p.id = auth.uid())
    and (matter_id is null or public.can_see_matter(matter_id))
    and (assigned_to is null or exists (select 1 from public.profiles p where p.id = assigned_to and p.firm_id = tasks.firm_id))
  );

create or replace function public.workflow_do(w public.workflows, p_subject text, p_matter uuid, p_title text, p_link text) returns void
language plpgsql security definer set search_path = public as $$
declare v_people uuid[]; m record; v_person uuid;
begin
  insert into workflow_runs (workflow_id, subject) values (w.id, p_subject) on conflict do nothing;
  if not found then return; end if;
  select created_by, assigned_attorneys into m from matters where id = p_matter;
  select array_agg(p.id order by p.id = m.created_by) into v_people from profiles p
    where p.firm_id = w.firm_id and (p.id = any(coalesce(m.assigned_attorneys, '{}')) or p.id = m.created_by);
  if w.action = 'add_tasks' then
    insert into tasks (firm_id, matter_id, title, due_on, assigned_to, workflow_id)
    select w.firm_id, p_matter, left(x->>'title', 200), pakistan_today() + coalesce((x->>'days')::int, 0), v_people[1], w.id
    from jsonb_array_elements(w.tasks) x where trim(coalesce(x->>'title', '')) <> '';
  elsif w.action = 'notify_team' then
    foreach v_person in array coalesce(v_people, '{}') loop
      insert into notifications (firm_id, user_id, title, message, type, link)
      values (w.firm_id, v_person, w.name, coalesce(nullif(trim(w.message), ''), p_title), 'info', p_link);
    end loop;
  end if;
end $$;

create or replace function public.workflow_case_changed() returns trigger
language plpgsql security definer set search_path = public as $$
declare w public.workflows;
begin
  for w in select * from workflows where firm_id = new.firm_id and active
    and ((tg_op = 'INSERT' and event = 'case_opened') or (tg_op = 'UPDATE' and event = 'case_status' and event_value = new.matter_status::text)) loop
    perform workflow_do(w, 'case:' || new.id || case when tg_op = 'UPDATE' then ':' || new.matter_status || ':' || txid_current() else '' end,
      new.id, 'Case ' || new.serial_number, '/cases/' || new.id);
  end loop;
  return new;
end $$;
drop trigger if exists workflow_case_opened on public.matters;
create trigger workflow_case_opened after insert on public.matters for each row execute function public.workflow_case_changed();
drop trigger if exists workflow_case_status on public.matters;
create trigger workflow_case_status after update of matter_status on public.matters
  for each row when (old.matter_status is distinct from new.matter_status) execute function public.workflow_case_changed();

-- Run once a day by the server. Does the tasks and notices, and returns the
-- emails for the server to send.
create or replace function public.workflow_run_due() returns table (workflow uuid, subject text, event text, email text, client_name text,
  firm_name text, message text, invoice_number text, amount numeric, happens_at timestamptz, place text, case_name text)
language plpgsql security definer set search_path = public as $$
declare r record;
begin
  for r in
    select w as rule, 'hearing:' || h.id || ':' || h.scheduled_at as subject, h.matter_id, '/calendar' as link, 'Hearing ' || m.serial_number as title,
      c.email, c.full_name, f.name as firm_name, null::text as invoice_number, null::numeric as amount, h.scheduled_at as happens_at,
      coalesce(nullif(h.location, ''), m.court_name) as place, coalesce(m.case_number, m.serial_number) as case_name
    from workflows w join hearings h on h.firm_id = w.firm_id and h.status = 'scheduled' and h.scheduled_at > now()
      and (h.scheduled_at at time zone 'Asia/Karachi')::date <= pakistan_today() + w.days
    join matters m on m.id = h.matter_id left join clients c on c.id = m.client_id join firms f on f.id = w.firm_id
    where w.active and w.event = 'hearing_soon' and not exists (select 1 from workflow_runs x where x.workflow_id = w.id and x.subject = 'hearing:' || h.id || ':' || h.scheduled_at)
    union all
    -- Only invoices that reach the day after the step was turned on, so old debts are not all chased at once.
    select w, 'invoice:' || i.id, i.matter_id, '/billing', 'Invoice ' || i.invoice_number || ' is overdue', c.email, c.full_name, f.name, i.invoice_number,
      i.total_amount - i.amount_paid, i.due_date::timestamptz, null, null
    from workflows w join invoices i on i.firm_id = w.firm_id and i.status in ('sent', 'overdue') and i.total_amount > i.amount_paid
      and i.due_date + w.days <= pakistan_today() and i.due_date + w.days >= (w.active_since at time zone 'Asia/Karachi')::date
    join clients c on c.id = i.client_id join firms f on f.id = w.firm_id
    where w.active and w.event = 'invoice_overdue' and not exists (select 1 from workflow_runs x where x.workflow_id = w.id and x.subject = 'invoice:' || i.id)
    limit 500
  loop
    if (r.rule).action = 'email_client' then
      if r.email is null or r.email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then continue; end if;
      insert into workflow_runs (workflow_id, subject) values ((r.rule).id, r.subject) on conflict do nothing;
      if not found then continue; end if;
      workflow := (r.rule).id; subject := r.subject; event := (r.rule).event; email := r.email; client_name := r.full_name; firm_name := r.firm_name;
      message := (r.rule).message; invoice_number := r.invoice_number; amount := r.amount; happens_at := r.happens_at; place := r.place; case_name := r.case_name;
      return next;
    else
      perform workflow_do(r.rule, r.subject, r.matter_id, r.title, r.link);
    end if;
  end loop;
end $$;

-- ===========================================================================
-- 10. Payment links: the client pays the firm directly and says so.
-- ===========================================================================
create table if not exists public.firm_payment_details (
  firm_id uuid primary key references public.firms(id) on delete cascade,
  account_title text not null check (char_length(trim(account_title)) between 1 and 120),
  raast_id text check (char_length(raast_id) <= 34),
  bank_name text check (char_length(bank_name) <= 80),
  iban text check (iban ~ '^PK[0-9]{2}[A-Z]{4}[A-Z0-9]{16}$'),
  easypaisa text check (easypaisa ~ '^03[0-9]{9}$'),
  jazzcash text check (jazzcash ~ '^03[0-9]{9}$'),
  updated_at timestamptz not null default now(),
  check (coalesce(raast_id, iban, easypaisa, jazzcash) is not null)
);
alter table public.firm_payment_details enable row level security;
drop policy if exists "Firm reads payment details" on public.firm_payment_details;
create policy "Firm reads payment details" on public.firm_payment_details for select to authenticated
  using (firm_id = (select p.firm_id from public.profiles p where p.id = auth.uid()));
drop policy if exists "Principals set payment details" on public.firm_payment_details;
create policy "Principals set payment details" on public.firm_payment_details for all to authenticated
  using (public.is_principal_or_owner(firm_id)) with check (public.is_principal_or_owner(firm_id));

create table if not exists public.payment_links (
  invoice_id uuid primary key references public.invoices(id) on delete cascade,
  firm_id uuid not null references public.firms(id) on delete cascade,
  access_token text not null unique check (char_length(access_token) >= 32),
  created_at timestamptz not null default now()
);
create table if not exists public.payment_claims (
  id uuid primary key default gen_random_uuid(),
  firm_id uuid not null references public.firms(id) on delete cascade,
  invoice_id uuid not null references public.invoices(id) on delete cascade,
  amount numeric(14,2) not null check (amount > 0),
  method text not null check (method in ('raast', 'bank', 'easypaisa', 'jazzcash')),
  reference text not null check (char_length(trim(reference)) between 3 and 60),
  paid_on date not null,
  status text not null default 'waiting' check (status in ('waiting', 'confirmed', 'rejected')),
  decided_by uuid references public.profiles(id) on delete set null,
  decided_at timestamptz,
  created_at timestamptz not null default now()
);
-- One transaction number counts once per invoice.
create unique index if not exists payment_claims_reference_idx on public.payment_claims (invoice_id, lower(trim(reference))) where status <> 'rejected';
create index if not exists payment_claims_firm_idx on public.payment_claims (firm_id) where status = 'waiting';
do $$
declare t text;
begin
  foreach t in array array['payment_links', 'payment_claims'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke insert, update, delete, truncate on public.%I from anon, authenticated', t);
    execute format('drop policy if exists "Firm reads" on public.%I', t);
    execute format('create policy "Firm reads" on public.%I for select to authenticated using (firm_id = (select p.firm_id from public.profiles p where p.id = auth.uid()))', t);
  end loop;
end $$;

do $$
declare f record;
begin
  for f in select p.oid::regprocedure as signature from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname like 'workflow\_%' loop
    execute format('revoke all on function %s from public, anon, authenticated', f.signature);
  end loop;
  grant execute on function public.workflow_run_due() to service_role;
end $$;
