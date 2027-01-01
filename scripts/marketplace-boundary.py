"""Local manifest inspection only. Emit classifications, never environment values."""
import json
import sys
import tomllib
from pathlib import Path


def config(suffix):
    return config_file(f"wrangler{suffix}.toml")


def config_file(filename):
    with Path(filename).open("rb") as stream:
        return tomllib.load(stream)


def inspect():
    portal, market, identity, payments = map(config, ("", ".marketplace", ".customer-identity", ".customer-payments"))
    staging = config_file("wrangler.marketplace.staging.toml")
    portal_staging = config_file("wrangler.portal.staging.toml")
    staff = {db["database_id"] for db in portal["d1_databases"]}
    prod = {db["database_id"] for db in market["d1_databases"]}
    workers = {w["name"]: w for w in (portal, market, identity, payments)}
    domains = {}
    for name, app in (("production", market), ("staging", staging)):
        edges = []

        def edge(target, kind, state, impact, action, source="MAX-MARKETPLACE"):
            edges.append(dict(environment=name, source=source, target=target, kind=kind, state=state,
                              impact=impact, next=action, evidence="Wrangler declarations only"))

        dbs = app.get("d1_databases", [])
        ids = {db["database_id"] for db in dbs}
        bindings = {s["binding"]: s["service"] for s in app.get("services", [])}
        settings = app.get("vars", {})
        expected_migrations = "apps/marketplace/d1/migrations" if name == "staging" else "apps/worker/d1/marketplace"
        db_ok = len(dbs) == 1 and dbs[0]["binding"] == "MARKETPLACE_DB" and not ids & staff and (
            name == "production" or not ids & prod) and dbs[0].get("migrations_dir") == expected_migrations
        edge("D1", "storage", "shared" if ids & staff else "declared" if db_ok else "missing or mixed",
             "Customer and staff data must not share storage or schema.",
             "Require dedicated MARKETPLACE_DB, approved customer-only migration, hold transfer and restore proof.")
        seen = set()

        def visit(worker):
            for binding in worker.get("services", []):
                dest = binding["service"]
                if dest in seen:
                    continue
                seen.add(dest)
                if dest in workers and dest != portal["name"]:
                    visit(workers[dest])

        visit(app)
        edge("Portal-OS1", "service", "coupled" if portal["name"] in seen else "no declared path",
             "Sports telemetry may cross environments.", "Use an approved environment-specific projection or leave disabled.")
        edge("external services", "transitive", "unresolved" if seen - workers.keys() else "local inventory only",
             "Unknown downstream routes cannot establish independence.", "Verify deployed routing and downstream grants.")
        edge("customer sessions", "identity", "declared" if settings.get("MARKETPLACE_DOMAIN") == name and
             settings.get("ENVIRONMENT") == name and app["name"] != portal["name"] else "mismatch",
             "Mismatched runtime or session audience.", "Verify isolated authority, callback, origin and revocation.")
        for key in ("CUSTOMER_IDENTITY", "PAYMENTS", "DOWNLOADS"):
            target = bindings.get(key)
            state = "disabled" if name == "staging" and not target else "missing" if not target else "coupled" if target == portal["name"] else "unverified"
            edge(key, "private binding", state,
                 "Sign-in, checkout or delivery unavailable.", "Approve scoped provider, isolated storage, service identity and limits.")
        iv = identity["vars"]
        oidc_state = "disabled" if name == "staging" and "CUSTOMER_IDENTITY" not in bindings else (
            "unverified" if iv.get("MARKETPLACE_ORIGIN") == settings.get("MARKETPLACE_ORIGIN")
            and not any("REPLACE" in iv.get(k, "REPLACE") for k in ("OIDC_ISSUER", "OIDC_CLIENT_ID")) else "mismatch or placeholder")
        edge("OIDC", "callback", oidc_state,
             "Identity configuration cannot establish customer access.", "Validate issuer, client audience and callback.", "CUSTOMER_IDENTITY")
        edge("settlement", "webhook", "disabled" if name == "staging" and "PAYMENTS" not in bindings else "test only", "Payment Worker supports test keys and separate checkout storage.",
             "Approve beneficiary, webhook reconciliation interface and dedicated provider ledger.", "PAYMENTS")
        edge("secret store", "credentials", "coupled" if any(k.startswith(("STAFF_", "GOVERNOR_")) or
             k.endswith(("_TOKEN", "_SECRET", "_KEY")) for k in settings) else "not declared",
             "Plaintext or reused grants break isolation.", "Independently verify scoped references, rotation and revocation.")
        edge("Marketplace control", "reporting", "not declared" if name == "staging" and "MARKETPLACE_CONTROL" not in bindings else "not authorised", "Legacy staff routes require direct table access.",
             "Approve private reporting credentials and operational mandates.", "Portal-OS1")
        edge("Marketplace catalogue", "release", "blocked", "Local references cannot authorise distribution.",
             "Verify origin, version, digest, rights and Founder release via MII_FACTORY_RECORDS.", "MAX Factory")
        edge("Commerce holds", "governance", "blocked", "A new empty audit store must not clear existing holds.",
             "Reconcile all holds and establish authenticated revocation propagation before cutover.", "Portal-OS1")
        edge("staging namespaces", "legacy exports", "review" if app.get("exports") else "not declared",
             "Class exports preserve old namespaces; not proof of active access.", "Inventory namespace ownership without deleting state.")
        if name == "staging":
            portal_dbs = portal_staging.get("d1_databases", [])
            portal_migration = Path("apps/portal/d1/migrations")
            portal_files = sorted(portal_migration.glob("*.sql")) if portal_migration.exists() else []
            portal_sql = "\n".join(file.read_text(encoding="utf8") for file in portal_files)
            portal_forbidden = ("customer_accounts", "customer_sessions", "login_challenges", "sovereign_customer_sessions",
                                "marketplace_orders", "customer_library", "marketplace_reviews", "marketplace_downloads",
                                "marketplace_seller_submissions", "marketplace_owner_submissions", "chess_reviews",
                                "marketplace_offers", "marketplace_opportunities", "wardrobe_orders", "commerce_events",
                                "marketplace_domain", "marketplace_factory_refs", "marketplace_commerce_control",
                                "marketplace_commerce_control_events")
            portal_safe = (
                portal_staging.get("account_id") == "3967f13e9c6ce899f4e177c113734a1e"
                and portal_staging.get("workers_dev") is False
                and portal_staging.get("preview_urls") is False
                and len(portal_dbs) == 1
                and portal_dbs[0].get("database_id") == "6d4cfe66-6dd0-4fbc-a4ae-ae2338602598"
                and portal_dbs[0].get("binding") == "DB"
                and portal_dbs[0].get("migrations_dir") == "apps/portal/d1/migrations"
                and bool(portal_files)
                and all(name in portal_sql for name in ("CREATE TABLE access_audit", "CREATE TABLE marketplace_releases", "CREATE TABLE products", "CREATE TABLE staff_sessions"))
                and not any(__import__("re").search(r"CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?"+name+r"\b", portal_sql, __import__("re").I) for name in portal_forbidden)
            )
            edge("Portal isolated staging schema", "storage", "verified" if portal_safe else "mismatch",
                 "Portal authority and customer Marketplace data must use distinct staging D1 schemas.",
                 "Keep Portal's Factory and orchestration tables while excluding all customer-owned Marketplace tables.", "Portal-OS1")
            origin = "https://marketplace-staging.openportalmax1.workers.dev"
            worker_source = Path("apps/worker/src/marketplace-worker.ts").read_text(encoding="utf8")
            migration = Path("apps/marketplace/d1/migrations")
            migration_files = sorted(migration.glob("*.sql")) if migration.exists() else []
            forbidden = ("products", "staff_sessions", "factory_runs", "security_audit", "access_audit")
            sql = "\n".join(file.read_text(encoding="utf8") for file in migration_files)
            safe = (
                app.get("account_id") == "3967f13e9c6ce899f4e177c113734a1e"
                and app.get("workers_dev") is True
                and app.get("preview_urls") is False
                and len(dbs) == 1
                and dbs[0].get("database_id") == "6ccc577c-aece-449f-b4b2-825c1dc616fe"
                and dbs[0].get("binding") == "MARKETPLACE_DB"
                and dbs[0].get("migrations_dir") == "apps/marketplace/d1/migrations"
                and settings.get("MARKETPLACE_DOMAIN") == "staging"
                and settings.get("ENVIRONMENT") == "staging"
                and settings.get("MARKETPLACE_ORIGIN") == origin
                and settings.get("ALLOWED_ORIGINS") == origin
                and "ENV" not in settings
                and not app.get("services")
                and not app.get("durable_objects")
                and not app.get("exports")
                and not app.get("triggers", {}).get("crons")
                and not any(key in bindings for key in ("CUSTOMER_IDENTITY", "PAYMENTS", "DOWNLOADS", "SPORTS_API", "PORTAL_MISSION_CONTROL", "MARKETPLACE_CONTROL"))
                and 'env.MARKETPLACE_DOMAIN === "staging" && !isStagingCatalogueRequest(request)' in worker_source
                and bool(migration_files)
                and "CREATE TABLE marketplace_commerce_control" in sql
                and "'hold'" in sql
                and not any(__import__("re").search(r"CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?"+name+r"\b", sql, __import__("re").I) for name in forbidden)
            )
            edge("catalogue-only staging manifest", "release", "verified" if safe else "mismatch",
                 "Only public catalogue reads may be enabled in this disposable customer compartment.",
                 "Keep identity, payment, fulfilment, staff and control-plane routes disabled.")
        domains[name] = edges
    return domains


if __name__ == "__main__":
    inventory = inspect()
    if len(sys.argv) == 1:
        print(json.dumps(inventory))
    else:
        # No hosted migration or release adapter is approved for this profile.
        for item in inventory[sys.argv[1]]:
            print(item["target"], item["state"])
        failures = [
            item for item in inventory[sys.argv[1]]
            if item["state"] not in {"declared", "no declared path", "local inventory only", "not declared", "verified", "disabled"}
            and not (sys.argv[1] == "staging" and item["target"] in {"Marketplace catalogue", "Commerce holds"} and item["state"] == "blocked")
        ]
        if failures:
            raise SystemExit("Blocked: independent hosted schema, controls and approval not established")
