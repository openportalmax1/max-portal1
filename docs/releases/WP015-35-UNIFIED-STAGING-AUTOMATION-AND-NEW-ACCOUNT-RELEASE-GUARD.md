# WP015.35 — Unified Staging Automation and New-Account Release Guard

**PR:** #8 — open, draft, unmerged  
**Implementation head before this report:** `0960d0248cf0edd1de13e23f12d15676942b55a3`  
**Scope:** unified five-Worker staging pipeline, account isolation, separate migration/deployment jobs, production fail-closed gates.

## 1. Unified five-target staging release

Added `.github/workflows/cloudflare-staging.yml` as the single automated staging release pipeline. It is restricted to `main` and runs in this order:

1. Verify: workspace typecheck/build/tests, Project ICV isolated SQLite schema, Marketplace migration export and fresh SQLite schema validation, Marketplace staging-boundary inspection, OpenAPI checks and dry-runs for all five staging targets.
2. Security: exact-lockfile full and production npm audits, CycloneDX 1.6 generation, independent CycloneDX CLI validation, and a critical/high vulnerability gate.
3. Migrate: apply Portal, Marketplace and Project ICV D1 migrations to their three dedicated staging databases. This job is separate from deployment.
4. Deploy specialists: Research Source, Exa Search and Project ICV.
5. Deploy applications: Portal and Marketplace.
6. Acceptance: smoke-test Portal health and public Marketplace catalogue.

The specialist-first order ensures Portal's private service bindings have deployed targets before Portal is deployed. Marketplace is independent and has no Portal service binding. This removes the need for app-by-app manual deployment.

The pipeline requires the staging Cloudflare API token and verifies that the configured account ID is exactly the new connected account before any remote migration or deployment. It does not run from the candidate PR branch.

## 2. Production migration/deployment separation

Updated `.github/workflows/cloudflare-ci.yml`:
- Added a separate protected `migrate-production` job.
- The production Worker deploy job now depends on successful migration and runs only `wrangler deploy`; it no longer invokes a combined migration/deploy script.
- Removed the `deploy:worker:with-migrations` package script to prevent implicit migration through the normal deploy command.
- The migration gate requires the exact approved SHA, current main SHA, the new Cloudflare account, an explicitly configured `PORTAL_PRODUCTION_D1_ID`, a matching Wrangler binding, and a read-only Cloudflare D1 inventory check proving that the database exists in the new account.
- Staging database UUIDs are explicitly rejected as production targets.

The production gate is intentionally not satisfiable yet: the new Cloudflare account currently has no production D1 database, and `PORTAL_PRODUCTION_D1_ID` has not been provisioned. The production migration and deploy jobs therefore remain fail-closed.

## 3. Wrangler account isolation

Pinned every repository `wrangler*.toml` target to Cloudflare account:
`3967f13e9c6ce899f4e177c113734a1e`.

This includes Portal, Marketplace, Project ICV, Research Source, Exa Search, customer identity, customer payments test, BEEMAX model and BEEMAX web configs. The root Portal runtime's `CLOUDFLARE_ACCOUNT_ID` var now matches the new account. The customer-payments test origin now points at the new Marketplace staging workers.dev hostname.

A current-tree scan found no remaining legacy account ID in any Wrangler config. This does not provision production resources: historical production D1 UUIDs remain unresolved references in the new account until replaced with explicitly provisioned production databases. Remote deployment gates now fail closed rather than falling back to the legacy account.

## 4. New-account Cloudflare inventory — read-only recheck

Connected Cloudflare identity: `openportalmax1@proton.me`  
Account: `3967f13e9c6ce899f4e177c113734a1e`

Read-only inventory confirmed:
- `max-portal-staging-db` — `6d4cfe66-6dd0-4fbc-a4ae-ae2338602598` — 0 tables.
- `max-marketplace-staging-db` — `6ccc577c-aece-449f-b4b2-825c1dc616fe` — 0 tables.
- `max-project-icv-staging-db` — `6b3450ee-9fd3-431e-b4c3-df1a52a6d600` — 0 tables.
- Only the pre-existing `max-portal1` dashboard-template Worker is present.
- No Durable Object namespaces are present.
- No Pages projects are present.

No D1 migration, Worker upload/deployment, DO namespace creation, Pages deployment, DNS/domain change, secret write or application-data write was performed.

## 5. Application boundaries retained

- Project ICV staging flags are enabled in the Portal and executor configs, but no Worker has been deployed and the shared HMAC secret has not been provisioned; effective execution therefore remains unavailable. The executor D1 is isolated, billable providers are disabled, and the budget is zero.
- Research Source staging has its own `WebDomainReader` and `ResearchReaderQuota` classes, but its daily limit is zero and no source catalogue/domain allowlist is configured.
- Exa staging has its own `ExaSearchQuota` class and remains disabled until a staging-only provider key is installed.
- Marketplace staging has no service bindings, DOs or cron triggers. Only public catalogue GET routes are allowed. Customer identity, checkout, payments, settlement, downloads, wardrobe, seller/owner intake, staff and mission-control remain unavailable.
- Portal staging declares private service bindings to the specialist Workers, but none are deployed yet. Research is quota-disabled, Exa is provider-disabled, and Project ICV cannot authenticate without its post-deployment shared HMAC secret. Marketplace does not bind to Portal.

## 6. Exact-head CI status and security evidence

The current candidate head at report preparation was `0960d0248cf0edd1de13e23f12d15676942b55a3`. Its PR checks were queued; no pass is claimed.

A previously downloaded security artifact from an older revision reported 7 vulnerabilities (1 low, 1 moderate, 4 high, 1 critical) and the old CycloneDX generator's built-in validation failed with `cannot validate BOM`. That artifact is not evidence for the current lockfile. The lockfile now resolves the previously observed Vite, Hono, semver and top-level ws versions to patched releases. The current exact-head Dependency Security and SBOM workflow must still complete; the revised workflow generates with `--no-validate` and validates the produced document independently using CycloneDX CLI.

No security gate is marked passed until current-head full and production audit JSON plus independent BOM validation are observed.

## 7. Explicitly not done

- No staging D1 migrations or staging Worker deployments.
- No production D1 provisioning, migrations or Worker deployments.
- No live payments, USDC acceptance, provider activation or settlement.
- No custom domain, DNS zone or route has been configured. Cloudflare Zero Trust Access is not enabled on the new account; read-only Access API inspection returned `access.api.error.not_enabled` (HTTP 403). The unified staging workflow now requires a verified self-hosted Access app and owner/CI policies on the Portal workers.dev hostname before any remote staging migration or deployment.
- No PR merge and no MAX-CHESS R1 release approval.

## 8. Next gates

1. Poll the newest exact-head CI runs and inspect failing step logs.
2. Fix any Marketplace exporter/SQLite test, route test, Wrangler dry-run or SBOM validation failures.
3. Require a clean current-head security result before any remote staging migration.
4. After gates pass on main, the unified pipeline applies the three isolated staging D1 migration sets, deploys the three specialists first, then Portal and Marketplace, and runs smoke acceptance.
5. Complete staging end-to-end acceptance before provisioning any production D1 databases.
6. Provision production databases only after ownership, migration lineage, backup/restore and rollback plans are accepted; set `PORTAL_PRODUCTION_D1_ID` only after the new-account database is verified.
7. Keep payment and Project ICV execution disabled until their independent operational contracts and secrets are tested.

**Disposition:** WP015.35 AUTOMATION AND ACCOUNT GUARDS COMMITTED / EXACT-HEAD CI PENDING / THREE STAGING D1S STILL EMPTY / NO DEPLOYMENT OR MIGRATION PERFORMED / PRODUCTION FAIL-CLOSED.
