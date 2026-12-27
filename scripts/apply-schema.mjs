import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { Client } from "pg";

async function main() {
  const connectionString = process.env.SUPABASE_DB_URL;

  if (!connectionString) {
    console.error(
      "Missing SUPABASE_DB_URL. Grab the connection string from the Supabase dashboard (Project Settings → Database) and export it before running this script.",
    );
    process.exit(1);
  }

  const schemaPath = resolve(process.cwd(), "supabase/schema.sql");
  const mattersPoliciesPath = resolve(process.cwd(), "supabase/rls-policies-matters.sql");
  // Must run last: re-applying schema.sql recreates older, looser policies.
  const hardeningPath = resolve(process.cwd(), "supabase/migrations/20261202_security_hardening.sql");
  const lookupPath = resolve(process.cwd(), "supabase/migrations/20261203_auth_user_lookup.sql");
  const listingsPath = resolve(process.cwd(), "supabase/migrations/20261224_lawyer_listings.sql");
  const accountsPath = resolve(process.cwd(), "supabase/migrations/20261225_super_admin_accounts.sql");
  const enquiriesPath = resolve(process.cwd(), "supabase/migrations/20261226_cities_and_enquiries.sql");
  // Stays last: it replaces rules that the files above create.
  const rolesPath = resolve(process.cwd(), "supabase/migrations/20261230_role_boundaries.sql");
  const [schemaSql, mattersPoliciesSql, hardeningSql, lookupSql, listingsSql, accountsSql, enquiriesSql, rolesSql] = await Promise.all([
    readFile(schemaPath, "utf8"),
    readFile(mattersPoliciesPath, "utf8"),
    readFile(hardeningPath, "utf8"),
    readFile(lookupPath, "utf8"),
    readFile(listingsPath, "utf8"),
    readFile(accountsPath, "utf8"),
    readFile(enquiriesPath, "utf8"),
    readFile(rolesPath, "utf8"),
  ]);

  const client = new Client({
    connectionString,
    application_name: "lawyer-diary-schema-sync",
  });

  try {
    await client.connect();
    await client.query("begin;");
    await client.query(schemaSql);
    await client.query(mattersPoliciesSql);
    await client.query(hardeningSql);
    await client.query(lookupSql);
    await client.query(listingsSql);
    await client.query(accountsSql);
    await client.query(enquiriesSql);
    await client.query(rolesSql);
    await client.query("commit;");
    console.log("Schema, role-based matter policies and security hardening applied successfully");
  } catch (error) {
    await client.query("rollback;");
    console.error("❌ Failed to apply schema.sql");
    console.error(error);
    process.exitCode = 1;
  } finally {
    await client.end();
  }
}

main();

