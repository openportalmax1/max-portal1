import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

test("Portal staging migration retains Portal authority and excludes customer Marketplace data", (t) => {
  const db = new DatabaseSync(":memory:");
  t.after(() => db.close());
  db.exec("PRAGMA foreign_keys = ON");
  const directory = "apps/portal/d1/migrations";
  const migrations = readdirSync(directory).filter((name) => name.endsWith(".sql")).sort();
  assert.ok(migrations.length > 40, "expected the full Portal-owned migration history");
  assert.ok(migrations.includes("0006_ecosystem.sql"));
  assert.ok(migrations.includes("0013_catalog_telemetry_sessions.sql"));
  assert.equal(migrations.includes("0010_marketplace_download_audits.sql"), false);
  for (const migration of migrations) {
    const sql = readFileSync(directory + "/" + migration, "utf8");
    db.exec("BEGIN;\n" + sql + "\nCOMMIT;");
    assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), [], "foreign-key violation after " + migration);
  }

  const tables = new Set(db.prepare("SELECT name FROM sqlite_schema WHERE type='table' AND name NOT LIKE 'sqlite_%'").all().map((row) => row.name));
  for (const name of [
    "products",
    "factory_runs",
    "staff_sessions",
    "security_audit",
    "access_audit",
    "workflows",
    "workflow_history",
    "icv_registry",
    "icv_assignments",
    "capability_registry",
    "orchestration_projects",
    "orchestration_steps",
    "orchestration_results",
    "marketplace_creators",
    "marketplace_releases",
  ]) assert.ok(tables.has(name), "missing Portal-owned table: " + name);

  for (const name of [
    "customer_accounts",
    "customer_sessions",
    "login_challenges",
    "sovereign_customer_sessions",
    "marketplace_domain",
    "marketplace_factory_refs",
    "marketplace_commerce_control",
    "marketplace_commerce_control_events",
    "project_icv_operations",
    "marketplace_orders",
    "customer_library",
    "marketplace_reviews",
    "marketplace_downloads",
    "marketplace_download_audits",
    "marketplace_seller_submissions",
    "marketplace_seller_submission_events",
    "marketplace_owner_submissions",
    "marketplace_owner_submission_events",
    "chess_reviews",
    "marketplace_offers",
    "marketplace_offer_reviews",
    "marketplace_listing_revisions",
    "marketplace_listing_events",
    "marketplace_opportunities",
    "marketplace_opportunity_activity",
    "wardrobe_products",
    "wardrobe_variants",
    "wardrobe_orders",
    "wardrobe_order_items",
    "commerce_events",
  ]) assert.equal(tables.has(name), false, "customer-owned Marketplace table leaked into Portal: " + name);

  assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);
  const releaseForeignKeys = db.prepare("PRAGMA foreign_key_list(marketplace_releases)").all();
  assert.ok(releaseForeignKeys.some((row) => row.table === "products"), "Portal Factory release reference must remain attached to Portal products");

  const views = db.prepare("SELECT name,sql FROM sqlite_schema WHERE type='view'").all();
  for (const view of views) {
    assert.doesNotMatch(view.sql ?? "", /\b(?:customer_accounts|customer_sessions|marketplace_orders|customer_library|marketplace_reviews|marketplace_downloads|chess_reviews|marketplace_offers|marketplace_opportunities)\b/i);
    db.prepare("SELECT * FROM " + view.name + " LIMIT 0").all();
  }
  const triggers = db.prepare("SELECT name,sql FROM sqlite_schema WHERE type='trigger'").all();
  for (const trigger of triggers) {
    assert.doesNotMatch(trigger.sql ?? "", /\b(?:customer_accounts|customer_sessions|marketplace_orders|customer_library|marketplace_reviews|marketplace_downloads|chess_reviews|marketplace_offers|marketplace_opportunities)\b/i);
  }
});
