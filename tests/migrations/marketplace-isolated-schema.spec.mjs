import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

test("Marketplace staging migration is independently executable and contains only approved customer-domain schema", (t) => {
  const db = new DatabaseSync(":memory:");
  t.after(() => db.close());
  db.exec("PRAGMA foreign_keys = ON");
  const directory = "apps/marketplace/d1/migrations";
  const migrations = readdirSync(directory).filter((name) => name.endsWith(".sql")).sort();
  assert.equal(migrations.length, 10, "expected the reviewed Marketplace migration set plus its owned commerce-control migration");
  assert.ok(migrations.includes("0006_ecosystem.sql"));
  assert.ok(migrations.includes("0059_marketplace_publications.sql"));
  assert.ok(migrations.includes("0061_marketplace_commerce_control.sql"));
  for (const migration of migrations) {
    const sql = readFileSync(directory + "/" + migration, "utf8");
    db.exec("BEGIN;\n" + sql + "\nCOMMIT;");
    assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), [], "foreign-key violation after " + migration);
  }

  const tables = new Set(db.prepare("SELECT name FROM sqlite_schema WHERE type='table' AND name NOT LIKE 'sqlite_%'").all().map((row) => row.name));
  for (const name of [
    "marketplace_domain",
    "marketplace_factory_refs",
    "marketplace_creators",
    "marketplace_releases",
    "marketplace_orders",
    "customer_library",
    "marketplace_downloads",
    "marketplace_download_audits",
    "wardrobe_products",
    "wardrobe_variants",
    "wardrobe_orders",
    "wardrobe_order_items",
    "customer_accounts",
    "customer_sessions",
    "marketplace_reviews",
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
    "marketplace_commerce_control",
    "marketplace_commerce_control_events",
    "marketplace_control_receipts",
  ]) assert.ok(tables.has(name), "missing Marketplace-owned table: " + name);

  for (const forbidden of [
    "products",
    "staff_sessions",
    "factory_runs",
    "security_audit",
    "access_audit",
  ]) assert.equal(tables.has(forbidden), false, "Portal-owned table leaked into Marketplace: " + forbidden);

  assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);
  assert.deepEqual({ ...db.prepare("SELECT state,source,proof_digest,verified_at,valid_until FROM marketplace_commerce_control WHERE id=1").get() }, {
    state: "hold", source: "bootstrap", proof_digest: null, verified_at: null, valid_until: null,
  });
  assert.equal(db.prepare("SELECT EXISTS(SELECT 1 FROM marketplace_commerce_control WHERE id=1 AND state='clear' AND source='portal-governor' AND proof_digest IS NOT NULL AND verified_at IS NOT NULL AND valid_until>CURRENT_TIMESTAMP) AS clear").get().clear, 0);
  assert.throws(() => db.prepare("UPDATE marketplace_commerce_control SET state='clear',source='bootstrap' WHERE id=1").run(), /verified Portal Governor clearance required/);
  assert.throws(() => db.prepare("DELETE FROM marketplace_commerce_control WHERE id=1").run(), /commerce control state is immutable/);

  assert.deepEqual({ ...db.prepare("SELECT environment,mode FROM marketplace_domain WHERE id=1").get() }, {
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

  // Compile the exact SQL shapes used by the staging-allowlisted public GET routes.
  const columns = `r.id,r.slug,r.title,r.summary,r.type,r.price_minor AS priceMinor,r.currency,r.published_at AS publishedAt,
    c.name AS creatorName,c.slug AS creatorSlug`;
  const visibleRelease = "r.withdrawn_at IS NULL AND unixepoch(r.published_at) <= unixepoch('now')";
  const catalog = `(SELECT ${columns},NULL AS revision,NULL AS mediaId
    FROM marketplace_releases r JOIN marketplace_creators c ON c.id=r.creator_id WHERE ${visibleRelease}
    UNION ALL SELECT listing_id,listing_id,title,summary,category,price_minor,currency,published_at,attribution,NULL,revision,media_id
    FROM marketplace_current_listings) r`;
  db.prepare(`SELECT * FROM ${catalog} WHERE (r.title LIKE ? OR r.summary LIKE ?) AND r.type IN (?) ORDER BY r.publishedAt DESC,r.id LIMIT ? OFFSET ?`)
    .all("%catalog%", "%catalog%", "game", 25, 0);
  db.prepare(`SELECT * FROM ${catalog} WHERE r.slug=?`).get("missing-product");
  db.prepare("SELECT a.name,v.rating,v.body,v.updated_at AS updatedAt FROM marketplace_reviews v JOIN customer_accounts a ON a.id=v.customer_id WHERE v.release_id=? ORDER BY v.updated_at DESC LIMIT 50")
    .all("missing-product");
  db.prepare(`SELECT c.name,c.slug,c.bio FROM marketplace_creators c WHERE c.slug=? AND EXISTS(
    SELECT 1 FROM marketplace_releases r WHERE r.creator_id=c.id AND ${visibleRelease})`).get("missing-creator");
  db.prepare(`SELECT ${columns} FROM marketplace_releases r JOIN marketplace_creators c ON c.id=r.creator_id
    WHERE c.slug=? AND ${visibleRelease} ORDER BY r.published_at DESC LIMIT 100`).all("missing-creator");

  // Force SQLite to compile each public projection on the fresh schema.
  for (const view of ["marketplace_current_offers", "marketplace_current_listings", "marketplace_public_media"]) {
    db.prepare("SELECT * FROM " + view + " LIMIT 0").all();
  }
});
