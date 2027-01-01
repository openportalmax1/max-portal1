import { mkdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { readD1Migrations } from "@cloudflare/vitest-plugin";
import { partition } from "./marketplace-schema.mjs";

const environment = process.argv[2] ?? "staging";
if (environment !== "staging") throw new Error("Only the approved disposable staging domain can be exported");

const definitions = await readD1Migrations("apps/worker/d1/migrations");
const isolated = partition(definitions, environment).portal;
if (!isolated.length) throw new Error("Portal migration partition is empty");
const statements = isolated.flatMap(({ queries }) => queries).map((query) => query.trim()).filter(Boolean);
const sql = statements.join("\n");
const forbidden = /CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?(?:customer_accounts|customer_sessions|login_challenges|sovereign_customer_sessions|marketplace_orders|customer_library|marketplace_reviews|marketplace_downloads|marketplace_download_audits|marketplace_seller_submissions|marketplace_seller_submission_events|marketplace_owner_submissions|marketplace_owner_submission_events|chess_reviews|marketplace_offers|marketplace_offer_reviews|marketplace_listing_revisions|marketplace_listing_events|marketplace_opportunities|marketplace_opportunity_activity|wardrobe_products|wardrobe_variants|wardrobe_orders|wardrobe_order_items|marketplace_domain|marketplace_factory_refs|commerce_events)\b/i;
if (forbidden.test(sql)) throw new Error("Customer-owned Marketplace table detected in Portal staging migration set");
for (const required of ["CREATE TABLE access_audit", "CREATE TABLE marketplace_creators", "CREATE TABLE marketplace_releases", "CREATE TABLE products"]) {
  if (!sql.includes(required)) throw new Error("Portal-owned schema is incomplete: " + required);
}

const directory = join("apps", "portal", "d1", "migrations");
await mkdir(directory, { recursive: true });
await rm(join(directory, "0001_portal_staging.sql"), { force: true });
for (const migration of isolated) {
  const fileName = migration.name.endsWith(".sql") ? migration.name : migration.name + ".sql";
  const migrationSql = migration.queries.map((query) => query.trim()).filter(Boolean).join("\n") + "\n";
  if (!migrationSql.trim()) throw new Error("Empty Portal migration: " + fileName);
  await writeFile(join(directory, fileName), migrationSql, { encoding: "utf8", flag: "w" });
}
console.log(JSON.stringify({ directory, environment, migrations: isolated.map((migration) => migration.name), statements: statements.length }));
