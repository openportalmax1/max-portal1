import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

test("Marketplace staging migration is independently executable and contains only approved customer-domain schema", (t) => {
  const db = new DatabaseSync(":memory:");
  t.after(() => db.close());
  db.exec("PRAGMA foreign_keys = ON");
  db.exec(readFileSync("apps/marketplace/d1/migrations/0001_marketplace_staging.sql", "utf8"));

  const tables = new Set(db.prepare("SELECT name FROM sqlite_schema WHERE type='table' AND name NOT LIKE 'sqlite_%'").all().map((row) => row.name));
  for (const name of [
    "marketplace_domain",
    "marketplace_factory_refs",
    "marketplace_creators",
    "marketplace_releases",
    "customer_accounts",
    "customer_sessions",
    "login_challenges",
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
    "commerce_events",
  ]) assert.ok(tables.has(name), "missing Marketplace-owned table: " + name);

  for (const forbidden of [
    "products",
    "staff_sessions",
    "factory_runs",
    "security_audit",
    "access_audit",
  ]) assert.equal(tables.has(forbidden), false, "Portal-owned table leaked into Marketplace: " + forbidden);

  assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);
  assert.deepEqual(db.prepare("SELECT environment,mode FROM marketplace_domain WHERE id=1").get(), {
    environment: "staging",
    mode: "disposable",
  });
  const releaseForeignKeys = db.prepare("PRAGMA foreign_key_list(marketplace_releases)").all();
  assert.ok(releaseForeignKeys.some((row) => row.table === "marketplace_factory_refs"));
  assert.ok(!releaseForeignKeys.some((row) => row.table === "products"));

  for (const view of ["marketplace_current_offers", "marketplace_current_listings", "marketplace_public_media"]) {
    assert.ok(db.prepare("SELECT name FROM sqlite_schema WHERE type='view' AND name=?").get(view), "missing view: " + view);
  }
  for (const trigger of [
    "immutable_factory_ref",
    "marketplace_offer_revision",
    "marketplace_offer_release_revision",
    "marketplace_publish",
    "marketplace_receive",
  ]) assert.ok(db.prepare("SELECT name FROM sqlite_schema WHERE type='trigger' AND name=?").get(trigger), "missing trigger: " + trigger);

  // Force SQLite to compile each public projection on the fresh schema.
  for (const view of ["marketplace_current_offers", "marketplace_current_listings", "marketplace_public_media"]) {
    db.prepare("SELECT * FROM " + view + " LIMIT 0").all();
  }
});
