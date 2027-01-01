# WP015.27 — Five-Application Staging Deployment Readiness

**Date:** 2027-01-01  
**Branch:** `wp015-13/max-chess-intelligence-recovery`  
**Disposition:** DEPLOYMENT MANIFEST CREATED; DEPLOYMENT HELD AT VERIFIED SAFETY GATES.

## Completed

- Re-read all five Wrangler configs, Portal and Marketplace workflows, package scripts and application entrypoints.
- Created `config/deployment-manifest.staging.json` with the five application targets, exact staging D1 IDs, current DO ownership constraints and release policy.
- Preserved production configs and all existing database identifiers. No account IDs, vars, secrets, routes or service bindings changed.
- No staging Worker was deployed and no migration was run.

## Verified blockers

1. **Portal / specialist Durable Objects:** Portal currently exports six classes; Research Source independently declares `WebDomainReader`; Exa Search independently declares `ExaSearchQuota`; Marketplace staging repeats all six exports. Portal source also embeds research and Exa code. There is no safe basis to split these namespaces by editing TOML alone.
2. **Marketplace service dependency:** Marketplace top-level config binds `SPORTS_API` to Portal production Worker. Staging must not inherit or call production. No approved private staging service binding target exists yet.
3. **D1 schema ownership:** The three staging databases are empty. Portal and Marketplace point to the old shared production migration directory; Project ICV also points to that directory despite its separate old production database. Schema ownership and migration selection have not been validated per app.
4. **Public endpoint exposure:** Existing Marketplace workflow smoke-tests a historical workers.dev hostname. User authorization did not approve public hostnames, routes or DNS. The staging workflow must not publish a public endpoint without an explicit exposure design.
5. **Migration/deploy coupling:** Portal production workflow invokes `deploy:worker:with-migrations`, which applies remote D1 migrations and deploys in one step. This must be split into separately gated operations before production workflow changes.
6. **Five-app automation:** Existing workflows are split across Portal and Marketplace. Specialist Workers and Project ICV lack a unified staging release path.

## Staging manifest

`config/deployment-manifest.staging.json` records:
- Portal `max-portal-staging` → D1 `6d4cfe66-6dd0-4fbc-a4ae-ae2338602598`
- Marketplace `marketplace-staging` → D1 `6ccc577c-aece-449f-b4b2-825c1dc616fe`
- Project ICV `portal-project-icv-executor-staging` → D1 `6b3450ee-9fd3-431e-b4c3-df1a52a6d600`
- Research `beemax-research-source-staging` → `WebDomainReader`
- Exa `beemax-exa-search-staging` → `ExaSearchQuota`

The manifest is a planning/control artifact, not an executable deployment command. Each app remains blocked until its config and ownership status are resolved. It intentionally prevents treating a declared target as deploy-ready.

## Next technical sequence

1. Trace Marketplace calls to Portal services and determine whether a private staging Portal service binding can satisfy the API contract without public exposure.
2. Remove duplicate DO exports only after runtime call-graph tests prove no use; route Portal embedded Research/Exa through private service bindings or choose a single owner for each class.
3. Derive per-app D1 migration sets from actual schema reads/writes and tests; do not replay the whole Portal migration directory blindly.
4. Add explicit staging-only Wrangler environments/configs after the above decisions.
5. Split migration execution into its own protected workflow job; deploy Workers only after schema compatibility checks.
6. Add a reusable five-app workflow with PR verify-only, manual staging approval, exact-SHA artifact promotion, and a production environment wholly separate from staging.
7. Keep public endpoints disabled until private smoke-test strategy is implemented or public exposure is explicitly approved.

## Safety boundary

No Worker scripts, DO namespaces, migrations, routes, domains, secrets, KV, queues or application data were changed. The three approved staging D1 resources remain empty. Production and the legacy Cloudflare account remain untouched.

**WP015.27 — MANIFEST AND READINESS AUDIT COMPLETE / FIVE-APP DEPLOYMENT BLOCKED ON EXPLICIT TECHNICAL OWNERSHIP GATES.**
