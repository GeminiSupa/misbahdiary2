/**
 * Plays every role against the real database rules, in memory. Touches no server.
 *
 *   npm install --no-save @electric-sql/pglite
 *   node supabase/tests/role-boundaries.mjs            all checks must pass
 *   node supabase/tests/role-boundaries.mjs --before   the same without 20261230, to see what it closes
 */
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

// PGLITE_DIR lets the package live outside the project.
const from = createRequire(pathToFileURL(`${process.env.PGLITE_DIR ?? process.cwd()}/index.js`));
const load = async (name) => import(pathToFileURL(from.resolve(name)).href);
const { PGlite } = await load("@electric-sql/pglite");
const { pgcrypto } = await load("@electric-sql/pglite/contrib/pgcrypto");

const before = process.argv.includes("--before");
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const db = await PGlite.create({ extensions: { pgcrypto } });

// What Supabase provides around our own tables.
await db.exec(`
  create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
  create schema auth; create schema storage;
  create table auth.users (id uuid primary key default gen_random_uuid(), email text, raw_user_meta_data jsonb default '{}',
    raw_app_meta_data jsonb default '{}', created_at timestamptz default now(), last_sign_in_at timestamptz, banned_until timestamptz, email_confirmed_at timestamptz);
  create table auth.sessions (id uuid primary key default gen_random_uuid(), user_id uuid references auth.users on delete cascade, updated_at timestamptz);
  create function auth.uid() returns uuid language sql stable as $$
    select (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub')::uuid
  $$;
`);
await db.exec(`
  create table storage.buckets (id text primary key, name text, public boolean default false, file_size_limit bigint, allowed_mime_types text[]);
  create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text, owner uuid, metadata jsonb default '{}');
  create function storage.foldername(name text) returns text[] language sql immutable as $$ select (string_to_array(name, '/'))[1:array_length(string_to_array(name, '/'), 1) - 1] $$;
  alter table storage.objects enable row level security;
  create publication supabase_realtime;
  grant usage on schema public, auth, storage to anon, authenticated, service_role;
  grant execute on all functions in schema auth, storage to anon, authenticated, service_role;
  grant all on all tables in schema storage to anon, authenticated, service_role;
  alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
  alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
  alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;
`);

const files = [
  "schema.sql", "migrations/add_super_admin.sql", "migrations/add_case_type_other.sql", "migrations/add_audit_logs.sql",
  "migrations/add_team_messaging.sql", "migrations/add_matter_assignments_table.sql", "setup-storage.sql", "rls-policies-matters.sql",
  "migrations/20261202_security_hardening.sql", "migrations/20261203_auth_user_lookup.sql", "migrations/20261224_lawyer_listings.sql",
  "migrations/20261225_super_admin_accounts.sql", "migrations/20261226_cities_and_enquiries.sql", "migrations/20261227_office_accounts.sql",
  "migrations/20261228_plans_and_limits.sql",
  // Twice: it must be safe to run again.
  ...(before ? [] : ["migrations/20261230_role_boundaries.sql", "migrations/20261230_role_boundaries.sql",
    "migrations/20261231_immigration_and_reminders.sql", "migrations/20261231_immigration_and_reminders.sql"]),
];
const portalColumns = await readFile(resolve(root, "migrations/20260331_add_client_portal_columns.sql"), "utf8");
for (const file of files) {
  try {
    // schema.sql has functions that come before the tables they read.
    await db.exec(`set check_function_bodies = ${/2026123[01]/.test(file) ? "on" : "off"}`);
    let sql = await readFile(resolve(root, file), "utf8");
    // Its rules need the portal columns, which came in a later file.
    if (file === "schema.sql") sql = sql.replace("-- RLS Policies", () => `${portalColumns}\n-- RLS Policies`);
    await db.exec(sql);
  } catch (error) {
    console.error(`Could not load ${file}: ${error.message}`);
    process.exit(1);
  }
}

const id = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const who = { owner: 1, partner: 2, associate: 3, other: 4, staff: 5, invitedClient: 6, portal: 7, rival: 8 };
const FIRM = id(101), RIVAL_FIRM = id(102), CLIENT = id(201), CLIENT2 = id(202), RIVAL_CLIENT = id(203);
const OPEN = id(301), SECRET = id(302);

await db.exec(Object.entries(who).map(([name, n]) => `insert into auth.users (id, email) values ('${id(n)}', '${name}@test.invalid');`).join("\n"));
await db.exec(`
  insert into firms (id, name, owner_id) values ('${FIRM}', 'Firm', '${id(who.owner)}'), ('${RIVAL_FIRM}', 'Rival', '${id(who.rival)}');
  update profiles set firm_id = '${FIRM}', role = 'principal_partner' where id in ('${id(who.owner)}', '${id(who.partner)}');
  update profiles set firm_id = '${FIRM}', role = 'associate' where id in ('${id(who.associate)}', '${id(who.other)}');
  update profiles set firm_id = '${FIRM}', role = 'staff' where id = '${id(who.staff)}';
  update profiles set firm_id = '${RIVAL_FIRM}', role = 'principal_partner' where id = '${id(who.rival)}';
  -- Someone who accepted a "client" invitation before the rule existed.
  alter table profiles disable trigger user;
  update profiles set firm_id = '${FIRM}', role = 'client' where id = '${id(who.invitedClient)}';
  alter table profiles enable trigger user;
  insert into clients (id, firm_id, name, full_name, address, auth_user_id, portal_enabled) values
    ('${CLIENT}', '${FIRM}', 'A', 'Client A', 'x', null, false), ('${CLIENT2}', '${FIRM}', 'B', 'Client B', 'x', '${id(who.portal)}', true),
    ('${RIVAL_CLIENT}', '${RIVAL_FIRM}', 'R', 'Rival client', 'x', null, false);
`);
const matterColumns = (await db.query(`select column_name, udt_name from information_schema.columns
  where table_schema = 'public' and table_name = 'matters' and is_nullable = 'NO' and column_default is null`)).rows;
const matter = (values) => {
  const row = { ...values };
  for (const { column_name: c, udt_name: type } of matterColumns) {
    row[c] ??= { matter_type: "advisory", matter_status: "pending", matter_party_type: "individual", uuid: CLIENT }[type] ?? "x";
  }
  const keys = Object.keys(row);
  return `insert into matters (${keys.join(", ")}) values (${keys.map((k) => `'${row[k]}'`).join(", ")})`;
};
await db.exec(`
  ${matter({ id: OPEN, firm_id: FIRM, client_id: CLIENT, serial_number: "S-1", created_by: id(who.associate), assigned_attorneys: `{${id(who.staff)}}` })};
  ${matter({ id: SECRET, firm_id: FIRM, client_id: CLIENT2, serial_number: "S-2", created_by: id(who.owner) })};
  insert into invoices (id, firm_id, client_id, matter_id, invoice_number, status, total_amount, created_by) values
    ('${id(401)}', '${FIRM}', '${CLIENT}', '${OPEN}', 'I-1', 'sent', 100, '${id(who.owner)}'),
    ('${id(402)}', '${FIRM}', '${CLIENT2}', '${SECRET}', 'I-2', 'sent', 900, '${id(who.owner)}');
  insert into payment_links (invoice_id, firm_id, access_token) values ('${id(402)}', '${FIRM}', repeat('s', 40));
  insert into time_entries (id, firm_id, matter_id, user_id, started_at, ended_at, duration_minutes) values
    ('${id(501)}', '${FIRM}', '${OPEN}', '${id(who.associate)}', now(), now(), 60), ('${id(502)}', '${FIRM}', '${SECRET}', '${id(who.owner)}', now(), now(), 60);
  insert into firm_invitations (firm_id, email, role, token, invited_by, expires_at) values ('${FIRM}', 'new@test.invalid', 'principal_partner', 'secret-token', '${id(who.owner)}', now() + interval '7 days');
  insert into messages (id, firm_id, sender_id, recipient_id, content) values
    ('${id(601)}', '${FIRM}', '${id(who.owner)}', '${id(who.partner)}', 'private'), ('${id(602)}', '${FIRM}', '${id(who.owner)}', null, 'to all'),
    ('${id(603)}', '${FIRM}', '${id(who.owner)}', '${id(who.staff)}', 'pay 500');
  insert into client_lawyer_messages (firm_id, client_id, lawyer_profile_id, sender_auth_user_id, content) values ('${FIRM}', '${CLIENT2}', '${id(who.owner)}', '${id(who.portal)}', 'for my lawyer');
  insert into notifications (id, firm_id, user_id, type, title) values ('${id(701)}', '${FIRM}', '${id(who.owner)}', 'info', 'own'), ('${id(702)}', '${FIRM}', null, 'info', 'all'), ('${id(703)}', '${FIRM}', '${id(who.staff)}', 'info', 'staff');
  insert into calendar_events (id, firm_id, matter_id, event_type, event_date) values ('${id(801)}', '${FIRM}', '${SECRET}', 'hearing', current_date), ('${id(802)}', '${FIRM}', '${OPEN}', 'hearing', current_date);
  insert into documents (id, firm_id, matter_id, storage_path, file_name) values ('${id(901)}', '${FIRM}', '${SECRET}', '${FIRM}/${SECRET}/1-a.pdf', 'a.pdf'), ('${id(902)}', '${FIRM}', '${OPEN}', '${FIRM}/${OPEN}/1-b.pdf', 'b.pdf');
  insert into storage.objects (bucket_id, name, owner) values ('case_files', '${FIRM}/${SECRET}/1-a.pdf', '${id(who.owner)}'), ('case_files', '${FIRM}/${OPEN}/1-b.pdf', '${id(who.associate)}'),
    ('case_files', '${FIRM}/clients/${CLIENT}/1-c.pdf', '${id(who.owner)}'), ('case_files', '${RIVAL_FIRM}/clients/${RIVAL_CLIENT}/1-d.pdf', '${id(who.rival)}');
`);

/** Runs one statement as a signed-in person and undoes it. Returns the number of rows, or the refusal. */
async function as(person, sql) {
  const signedIn = person !== "visitor";
  const claims = JSON.stringify(signedIn ? { sub: id(who[person]), role: "authenticated" } : { role: "anon" });
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [claims]);
    await db.exec(`set local role ${signedIn ? "authenticated" : "anon"}`);
    const result = await db.query(sql);
    return result.fields.length ? result.rows.length : result.affectedRows ?? 0;
  } catch (error) {
    if (!["42501", "VD001"].includes(error.code)) return `ERROR ${error.code}: ${error.message}`;
    return "refused";
  } finally {
    await db.exec("rollback");
  }
}

let failed = 0;
let total = 0;
async function check(label, person, sql, expected) {
  const got = await as(person, sql);
  const ok = expected === "blocked" ? got === 0 || got === "refused" : got === expected;
  total += 1;
  if (!ok) failed += 1;
  if (!ok || process.argv.includes("--all")) console.log(`${ok ? "ok  " : "FAIL"} ${person}: ${label} (expected ${expected}, got ${got})`);
}

const tables = ["clients", "matters", "invoices", "documents", "hearings", "time_entries", "messages", "staff", "offices", "audit_logs",
  "payment_links", "firm_payment_details", "firm_invitations", "client_lawyer_messages", "calendar_events", "tasks", "cases", "finances", "case_histories", "journal_entries", "payslips"];

// The client side: nothing of the firm, whichever way they got an account.
for (const table of tables) {
  await check(`reads ${table}`, "visitor", `select 1 from ${table}`, "blocked");
  await check(`reads ${table}`, "invitedClient", `select 1 from ${table}`, "blocked");
  await check(`reads ${table}`, "portal", `select 1 from ${table}`, table === "client_lawyer_messages" ? 1 : "blocked");
}
for (const person of ["portal", "invitedClient"]) {
  await check("sees the firm's people", person, "select 1 from profiles where id <> auth.uid()", "blocked");
  await check("opens files", person, "select 1 from storage.objects", "blocked");
  await check("makes themselves a partner", person, "update profiles set role = 'principal_partner' where id = auth.uid()", "blocked");
  await check("moves themselves into a firm", person, `update profiles set firm_id = '${RIVAL_FIRM}' where id = auth.uid()`, "blocked");
  await check("makes themselves super admin", person, "update profiles set is_super_admin = true where id = auth.uid()", "blocked");
  await check("creates a firm directly", person, "insert into firms (name, owner_id) values ('x', auth.uid())", "blocked");
  await check("links themselves to another client", person, `update clients set auth_user_id = auth.uid() where id = '${CLIENT}'`, "blocked");
  await check("adds a client", person, `insert into clients (firm_id, name, full_name, address) values ('${FIRM}', 'x', 'x', 'x')`, "blocked");
  await check("writes to the team", person, `insert into messages (firm_id, sender_id, content) values ('${FIRM}', auth.uid(), 'x')`, "blocked");
  await check("lists firms and users as admin", person, "select admin_users()", "blocked");
}

// Another firm.
for (const table of ["clients", "invoices", "documents", "messages", "calendar_events", "time_entries"]) {
  await check(`reads ${table} of the firm`, "rival", `select 1 from ${table} where firm_id = '${FIRM}'`, "blocked");
}
await check("opens files of the firm", "rival", `select 1 from storage.objects where name like '${FIRM}%'`, "blocked");
await check("puts an event in another firm's calendar", "rival",
  `insert into calendar_events (firm_id, event_type, event_date, notified_users) values ('${FIRM}', 'hearing', current_date, '{${id(who.owner)}}')`, "blocked");
await check("invoices a client of another firm", "rival",
  `insert into invoices (firm_id, client_id, invoice_number) values ('${RIVAL_FIRM}', '${CLIENT}', 'x')`, "blocked");
await check("opens a case for a client of another firm", "rival", matter({ firm_id: RIVAL_FIRM, client_id: CLIENT, serial_number: "x", created_by: id(who.rival) }), "blocked");

// Staff see only what they are assigned to.
const hidden = [
  ["reads the hidden case", `select 1 from matters where id = '${SECRET}'`],
  ["reads its invoice", `select 1 from invoices where id = '${id(402)}'`],
  ["reads its payment link", "select 1 from payment_links"],
  ["reads its time", `select 1 from time_entries where id = '${id(502)}'`],
  ["reads its calendar", `select 1 from calendar_events where id = '${id(801)}'`],
  ["reads its document record", `select 1 from documents where id = '${id(901)}'`],
  ["opens its file", `select 1 from storage.objects where name like '%${SECRET}%'`],
  ["reads its client's messages", "select 1 from client_lawyer_messages"],
];
for (const person of ["staff", "other"]) {
  for (const [label, sql] of hidden) await check(label, person, sql, "blocked");
  await check("reads invitation tokens", person, "select token from firm_invitations", "blocked");
  await check("reads a private message of others", person, `select 1 from messages where id = '${id(601)}'`, "blocked");
  await check("reads the owner's notifications", person, `select 1 from notifications where id = '${id(701)}'`, "blocked");
  await check("sends a notification as the firm", person, `insert into notifications (firm_id, type, title) values ('${FIRM}', 'info', 'fake')`, "blocked");
  await check("deletes a client", person, `delete from clients where id = '${CLIENT}'`, "blocked");
  await check("deletes an invoice", person, `delete from invoices where id = '${id(401)}'`, "blocked");
  await check("deletes all files", person, `delete from storage.objects where owner <> auth.uid()`, "blocked");
  await check("replaces a file", person, "update storage.objects set metadata = '{}'", "blocked");
  await check("makes someone staff lead", person, `insert into staff (user_id, firm_id, role) values (auth.uid(), '${FIRM}', 'senior')`, "blocked");
  await check("reads the accounts", person, "select 1 from ledger_accounts", "blocked");
  await check("changes own role", person, "update profiles set role = 'principal_partner' where id = auth.uid()", "blocked");
}
await check("changes an invoice total", "staff", `update invoices set total_amount = 1 where id = '${id(401)}'`, "blocked");
await check("voids an invoice", "staff", `update invoices set status = 'void' where id = '${id(401)}'`, "blocked");
await check("changes a colleague's time", "staff", `update time_entries set duration_minutes = 1 where id = '${id(501)}'`, "blocked");
await check("rewrites a message they received", "staff", `update messages set content = 'pay 0' where id = '${id(603)}'`, "blocked");
await check("registers the hidden file under their own case", "staff",
  `insert into documents (firm_id, matter_id, storage_path, file_name) values ('${FIRM}', '${OPEN}', '${FIRM}/${SECRET}/1-a.pdf', 'x')`, "blocked");
await check("registers a file of another firm", "staff",
  `insert into documents (firm_id, matter_id, storage_path, file_name) values ('${FIRM}', '${OPEN}', '${RIVAL_FIRM}/clients/${RIVAL_CLIENT}/1-d.pdf', 'x')`, "blocked");

// Normal work goes on.
await check("sees own cases", "staff", "select 1 from matters", 1);
await check("sees clients", "staff", `select 1 from clients`, 2);
await check("sees the invoice of their case", "staff", "select 1 from invoices", 1);
await check("records a payment", "staff", `update invoices set amount_paid = 100, status = 'paid', paid_at = now() where id = '${id(401)}'`, 1);
await check("opens the file of their case", "staff", `select 1 from storage.objects where name like '%${OPEN}%'`, 1);
await check("uploads to their case", "staff", `insert into storage.objects (bucket_id, name, owner) values ('case_files', '${FIRM}/${OPEN}/2-new.pdf', auth.uid())`, 1);
await check("registers the upload", "staff", `insert into documents (firm_id, matter_id, storage_path, file_name) values ('${FIRM}', '${OPEN}', '${FIRM}/${OPEN}/2-new.pdf', 'new.pdf') returning id`, 1);
await check("registers a client document", "staff", `insert into documents (firm_id, storage_path, file_name) values ('${FIRM}', '${FIRM}/clients/${CLIENT}/3-id.pdf', 'id.pdf') returning id`, 1);
await check("marks a notification read", "staff", `update notifications set read_at = now() where id = '${id(703)}'`, 1);
await check("sees own and shared notifications", "staff", "select 1 from notifications", 2);
await check("reads own and shared messages", "staff", "select 1 from messages", 2);
await check("marks a message read", "staff", `update messages set is_read = true, read_at = now() where id = '${id(603)}'`, 1);
await check("writes to the team", "staff", `insert into messages (firm_id, sender_id, content) values ('${FIRM}', auth.uid(), 'hi') returning id`, 1);
await check("adds a client", "associate", `insert into clients (firm_id, name, full_name, address) values ('${FIRM}', 'n', 'n', 'n') returning id`, 1);
await check("edits a client", "associate", `update clients set phone = '1' where id = '${CLIENT}'`, 1);
await check("opens a case", "associate", matter({ firm_id: FIRM, client_id: CLIENT, serial_number: "S-9", created_by: id(who.associate) }) + " returning id", 1);
await check("edits their case", "associate", `update matters set case_number = '9' where id = '${OPEN}'`, 1);
await check("creates an invoice", "associate", `insert into invoices (firm_id, client_id, matter_id, invoice_number, created_by) values ('${FIRM}', '${CLIENT}', '${OPEN}', 'I-9', auth.uid()) returning id`, 1);
await check("adds own time", "associate", `insert into time_entries (firm_id, matter_id, user_id, started_at) values ('${FIRM}', '${OPEN}', auth.uid(), now()) returning id`, 1);
await check("edits own time", "associate", `update time_entries set duration_minutes = 5 where id = '${id(501)}'`, 1);
await check("bills a colleague's time", "staff", `update time_entries set invoice_id = '${id(401)}' where id = '${id(501)}'`, 1);
await check("deletes own time", "associate", `delete from time_entries where id = '${id(501)}'`, 1);
await check("schedules a hearing", "associate", `insert into hearings (firm_id, matter_id, scheduled_at) values ('${FIRM}', '${OPEN}', now()) returning id`, 1);
await check("adds a task", "associate", `insert into tasks (firm_id, matter_id, title, assigned_to, created_by) values ('${FIRM}', '${OPEN}', 't', '${id(who.staff)}', auth.uid()) returning id`, 1);
await check("answers a client they work for", "associate", `insert into client_lawyer_messages (firm_id, client_id, lawyer_profile_id, sender_auth_user_id, content) values ('${FIRM}', '${CLIENT}', auth.uid(), auth.uid(), 'hi') returning id`, 1);
for (const person of ["owner", "partner"]) {
  await check("sees every case", person, "select 1 from matters", 2);
  await check("sees every invoice", person, "select 1 from invoices", 2);
  await check("sees invitations", person, "select 1 from firm_invitations", 1);
  await check("changes an invoice", person, `update invoices set total_amount = 5 where id = '${id(401)}'`, 1);
  await check("deletes an invoice", person, `delete from invoices where id = '${id(401)}'`, 1);
  await check("deletes a case with its records", person, `delete from matters where id = '${SECRET}'`, 1);
  await check("sees every file of the firm", person, "select 1 from storage.objects", 3);
  await check("deletes a file", person, `delete from storage.objects where name like '%${OPEN}%'`, 1);
  await check("answers a client", person, `insert into client_lawyer_messages (firm_id, client_id, lawyer_profile_id, sender_auth_user_id, content) values ('${FIRM}', '${CLIENT2}', '${id(who.owner)}', auth.uid(), 'hi') returning id`, 1);
}

if (!before) {
  // Asylum files, deadlines and papers follow the case.
  const [FIRST, SECOND] = [id(1001), id(1002)];
  await db.exec(`
    insert into immigration_cases (matter_id, country, route, stage, person_ref) values ('${SECRET}', 'GB', 'Asylum claim', 'Appeal', 'secret'), ('${OPEN}', 'US', 'Asylum claim', 'Appeal', 'x');
    insert into immigration_family (matter_id, full_name, relation) values ('${SECRET}', 'Child', 'Child');
    insert into matter_deadlines (id, matter_id, title, due_on) values ('${FIRST}', '${SECRET}', 'Appeal', current_date + 1), ('${SECOND}', '${OPEN}', 'Appeal', current_date + 1);
    insert into matter_checklist (matter_id, title) values ('${SECRET}', 'Passport');
    insert into push_devices (user_id, kind, token_hash) values ('${id(who.owner)}', 'android', repeat('a', 64));
  `);
  const caseTables = ["immigration_cases", "immigration_family", "matter_deadlines", "matter_checklist"];
  for (const table of [...caseTables, "push_devices", "reminder_log", "lawyer_listings", "listing_enquiries"]) {
    for (const person of ["visitor", "invitedClient", "portal", "rival"]) await check(`reads ${table}`, person, `select 1 from ${table}`, "blocked");
  }
  for (const table of caseTables) {
    for (const person of ["staff", "other"]) await check(`reads ${table} of the hidden case`, person, `select 1 from ${table} where matter_id = '${SECRET}'`, "blocked");
    await check(`reads ${table}`, "partner", `select 1 from ${table} where matter_id = '${SECRET}'`, 1);
  }
  await check("adds a deadline to the hidden case", "staff", `insert into matter_deadlines (matter_id, title, due_on) values ('${SECRET}', 'x', current_date)`, "blocked");
  await check("moves a deadline to the hidden case", "staff", `update matter_deadlines set matter_id = '${SECRET}' where id = '${SECOND}' and matter_id = '${SECRET}'`, "blocked");
  await check("adds a deadline in the name of another firm", "associate", `insert into matter_deadlines (matter_id, firm_id, title, due_on) values ('${OPEN}', '${RIVAL_FIRM}', 'x', current_date) returning id`, 1);
  await check("gives a deadline to someone outside the firm", "associate", `insert into matter_deadlines (matter_id, title, due_on, assigned_to) values ('${OPEN}', 'x', current_date, '${id(who.rival)}')`, "blocked");
  await check("edits the immigration details of their case", "staff", `update immigration_cases set stage = 'x' where matter_id = '${OPEN}'`, 1);
  await check("sets a time zone that does not exist", "owner", `update firms set timezone = 'Mars/Base' where id = '${FIRM}'`, "blocked");
  await check("sets a real time zone", "owner", `update firms set timezone = 'America/New_York' where id = '${FIRM}'`, 1);
  await check("runs the reminders", "owner", "select create_due_reminders()", "blocked");

  // Reminders: the right people, once, and nothing about a hidden case.
  const equal = (label, got, expected) => {
    total += 1;
    if (JSON.stringify(got) !== JSON.stringify(expected)) { failed += 1; console.log(`FAIL reminders: ${label} (expected ${JSON.stringify(expected)}, got ${JSON.stringify(got)})`); }
  };
  const name = Object.fromEntries(Object.entries(who).map(([key, n]) => [id(n), key]));
  const run = async (person) => (await db.query(`select * from create_due_reminders(${person ? `'${id(who[person])}'` : "null"})`)).rows;
  const people = (rows) => rows.map((row) => name[row.person]).sort();
  await db.exec(`
    update firms set timezone = 'America/New_York' where id = '${FIRM}';
    update matter_deadlines set share_with_client = false;
    delete from tasks; delete from hearings;
    insert into hearings (id, firm_id, matter_id, scheduled_at, kind, location) values ('${id(1101)}', '${FIRM}', '${SECRET}', now() + interval '20 hours', 'Interview', 'Newark');
  `);
  equal("one person's phone gets only their own", people(await run("staff")), ["staff"]);
  const all = await run();
  equal("everyone on the case, and the client for the interview only", people(all), ["associate", "owner", "owner", "portal"]);
  equal("nothing the second time", await run(), []);
  const interview = all.find((row) => name[row.person] === "portal");
  const local = (await db.query("select to_char((now() + interval '20 hours') at time zone 'America/New_York', 'FMHH12:MI AM') as at")).rows[0].at;
  equal("shown in the time of the firm", interview.message.includes(local) && /^Interview: (today|tomorrow)$/.test(interview.title), true);
  equal("a client is sent to the portal", interview.link, "/client/dashboard");
  await db.exec(`update hearings set scheduled_at = now() + interval '90 minutes' where id = '${id(1101)}'`);
  equal("a new time is a new reminder", people(await run()), ["owner", "portal"]);
  await db.exec(`update hearings set scheduled_at = now() + interval '6 days' where id = '${id(1101)}'; update notification_preferences set hearing_reminders = false where profile_id = '${id(who.owner)}'`);
  equal("not to someone who turned them off", people(await run()), ["portal"]);
  await db.exec(`update hearings set status = 'cancelled' where id = '${id(1101)}'; update matter_deadlines set done_at = now(); delete from reminder_log`);
  equal("nothing that is cancelled or done", await run(), []);
  await db.exec(`insert into tasks (firm_id, title, due_on, assigned_to) values ('${FIRM}', 'Post the form', current_date + 1, '${id(who.staff)}')`);
  equal("a task goes to the person who has it", people(await run()), ["staff"]);

  // Someone who left the firm keeps nothing, even a deadline that still has their name.
  await db.exec(`
    delete from tasks; delete from reminder_log;
    update matter_deadlines set done_at = null, assigned_to = '${id(who.staff)}' where id = '${FIRST}';
  `);
  equal("a deadline reaches the person it was given to", people(await run("staff")).includes("staff"), true);
  await db.exec(`begin; delete from reminder_log; set local session_replication_role = replica; update profiles set firm_id = null where id = '${id(who.staff)}'`);
  equal("not someone who has left the firm", people(await run("staff")), []);
  await db.exec("rollback; update matter_deadlines set done_at = now(), assigned_to = null; delete from reminder_log");

  // Listings.
  const listing = (values) => {
    const row = { user_id: id(who.owner), slug: "abc", full_name: "A B", enrolled_as: "x", bar_council: "x", enrolment_year: 2010, city: "x", courts: "{x}", practice_areas: "{x}", languages: "{x}", licence_number: "123", consent_at: "2026-01-01", ...values };
    return db.query(`insert into lawyer_listings (${Object.keys(row).join(", ")}) values (${Object.values(row).map((v) => `'${v}'`).join(", ")})`).then(() => "saved", (error) => error.code);
  };
  equal("Pakistan needs a Pakistani number", await listing({ phone: "+12025550123" }), "23514");
  equal("abroad needs a service", await listing({ phone: "+12025550123", country: "US" }), "23514");
  equal("a lawyer in the USA can be listed", await listing({ phone: "+12025550123", country: "US", services: "{Asylum}" }), "saved");
  equal("a lawyer in Pakistan as before", await listing({ phone: "+923001234567", user_id: id(who.partner), slug: "abd" }), "saved");
}

// Even trusted server code cannot turn a client into a member.
total += 1;
try {
  await db.exec(`begin; update profiles set firm_id = '${FIRM}', role = 'client' where id = '${id(who.portal)}'; rollback;`);
  failed += 1;
  console.log("FAIL server: a client can be made a member of the firm");
} catch (error) {
  await db.exec("rollback");
  if (error.code !== "VD001") { failed += 1; console.log("FAIL server:", error.message); }
}

console.log(`${total - failed} of ${total} checks passed${before ? " without the new rules" : ""}.`);
process.exit(failed ? 1 : 0);
