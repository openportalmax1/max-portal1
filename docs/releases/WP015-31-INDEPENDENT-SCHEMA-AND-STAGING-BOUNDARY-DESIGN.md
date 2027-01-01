# WP015.31 — Independent Schema Implementation and Staging Boundary Design

**Status:** SOURCE CLOSURE EXTENDED / SECURITY GATE PASS ON OBSERVED HEAD / MIGRATION IMPLEMENTATION BLOCKED / NO REMOTE CHANGES  
**Observed PR head:** `2d2a7debd0813c0595570620256a67cf6e854c60`  
**Branch:** `wp015-13/max-chess-intelligence-recovery`  
**PR:** #8 — open, draft, unmerged  
**Scope:** Exact-head CI refresh, Marketplace runtime-boundary inspection, initial staging-surface definition, and schema implementation readiness.

## 1. Executive result

WP015.31 advances the WP015.30 discovery but does not certify either isolated database baseline. A new exact-head security run passed end-to-end, including npm install, full and production-only audits, CycloneDX 1.6 generation, independent schema/document validation, and critical/high gate enforcement. Marketplace/MAX-CHESS verification also passed. Runtime E2E and Cloudflare build/test remained in progress at the observation point.

The Marketplace staging source inspection exposed an additional configuration contradiction: the isolated customer-store guard rejects an environment containing `SPORTS_API`, while the Marketplace Worker mission-control route requires `SPORTS_API` to call Portal. The current staging config intentionally has no such service binding, and also has no `MARKETPLACE_DB` binding. Adding the Portal binding directly to the same environment would cause the customer-store guard to fail. Do not weaken the guard or attach the production Portal service to resolve this.

**Decision:** Keep staging deployment and remote D1 migration blocked. Resolve the Marketplace control-plane/customer-plane split and explicit route allowlist, complete SQL dependency closure, then build and validate app-owned migrations on fresh local D1 databases.

## 2. Exact-head CI evidence

Observed at `2d2a7debd0813c0595570620256a67cf6e854c60`:

### Completed successfully
- Workspace typecheck — run `53184232032`.
- Catalogue integrity — run `53184232048`.
- MAX-CORE checks — run `53184232070`.
- OpenAPI checks — run `53184232081`.
- Marketplace & MAX-CHESS CI — run `53184232124`; verification job passed, including typecheck, MAX-CHESS unit tests, chess-review integration tests, Marketplace API/customer journey tests and Marketplace build.
- Dependency Security and SBOM — run `53184232228`; every job step passed:
  - exact lockfile install;
  - full dependency advisory audit;
  - production dependency advisory audit;
  - CycloneDX 1.6 generation;
  - independent CycloneDX schema/document validation;
  - critical/high vulnerability gate;
  - audit and SBOM artifact upload.

### Still running at last poll
- Runtime demonstration E2E — run `53184232003`, Playwright E2E step in progress.
- Cloudflare build, test and deploy workflow — PR run `53184232083`; typecheck and build passed, npm test was in progress, later dry-run/OpenAPI/E2E steps pending.
- Push Cloudflare build/test — run `53184226597`, in progress at last poll.

The Marketplace PR workflow's staging deploy and production deploy jobs were skipped, as expected for a PR event. No Worker was deployed by this observation.

**Qualification:** The SBOM/security gate is now PASS for the exact observed head. This does not itself authorize merge, staging, production, payment activation or release. Re-poll all in-progress jobs against the latest PR head before promoting this evidence.

## 3. Marketplace runtime and staging boundary findings

### 3.1 Current customer-store guard

`apps/worker/src/marketplace-domain.ts` only returns `MARKETPLACE_DB` when all conditions hold:
- domain is one of development, isolated-test or staging;
- no `ENV`, `DB`, `SPORTS_API`, Governor token, staff credentials or staff JWT secret are present;
- `MARKETPLACE_DB` exists;
- `ENVIRONMENT` matches the domain;
- the database contains `marketplace_domain(id=1, mode='disposable')` with the matching environment;
- Portal-owned tables `staff_sessions`, `products`, `factory_runs`, and `security_audit` are absent.

### 3.2 Conflicting mission-control service binding

`apps/worker/src/marketplace-worker.ts` calls `customerStore(env)` before route dispatch whenever `MARKETPLACE_DOMAIN` or `MARKETPLACE_DB` is set. The same module's `/api/sports/mission-control` route calls `proxyMissionControl`, which requires `env.SPORTS_API` and `env.SPORTS_TELEMETRY_TOKEN`. The customer-store guard rejects `env.SPORTS_API`.

The current `wrangler.marketplace.toml`:
- has a stale legacy `account_id`;
- production uses the Portal production service binding and shared production D1;
- staging is named `marketplace-worker-staging2`;
- staging sets `MARKETPLACE_DOMAIN=staging` but has no `MARKETPLACE_DB`, `SPORTS_API`, or telemetry secret binding;
- retains six unrelated Durable Object exports;
- points the staging browser origin at a public workers.dev hostname not yet accepted as the canonical launch hostname.

Consequences:
1. Staging cannot currently pass the customer-store guard because no isolated database binding/marker is configured.
2. Adding `SPORTS_API` directly to this Worker without changing the architecture makes `customerStore(env)` return null and causes the customer-database path to fail.
3. The production Portal service must never be inherited by Marketplace staging.
4. Do not weaken the customer-store guard as a quick fix.

### 3.3 Required architecture resolution

Choose and test one explicit boundary design before staging configuration:
- preferred: keep the Marketplace customer Worker free of Portal bindings and move the mission-control projection to a separate, narrowly scoped staging relay/gateway with its own private Portal-staging binding and telemetry authorization; expose only `{ systemHealth }` to the Marketplace surface; or
- an alternative only if a security review proves the customer DB compartment remains isolated without relaxing the existing forbidden-binding policy.

Add negative tests proving that the Marketplace customer Worker cannot access Portal DB, staff secrets, production services, or privileged Portal responses. Add positive tests proving the relay can reach only Portal staging and returns only the approved health projection.

## 4. Initial Marketplace staging acceptance scope

The existing dispatcher exposes multiple route families without one top-level explicit allowlist. The initial staging acceptance should be intentionally narrow:
- public catalogue reads only, backed by an isolated Marketplace catalogue/publication schema;
- health preview only through the separately isolated relay described above;
- no customer sign-in until the dedicated customer identity service and customer schema are independently provisioned and tested;
- no paid checkout, settlement, provider reconciliation, payout, payment webhook, Wardrobe purchase, download grant or fulfilment;
- no scheduled payment/settlement authority;
- seller/owner intake, private customer library and account mutation routes remain disabled until their own data, authorization and abuse controls are included in the certified baseline.

MAX-CHESS customer review persistence is not part of the first public-catalogue-only acceptance unless customer identity/session support is separately included and tested. Do not rely on absent tables to disable routes: implement explicit route-level deny/allow behavior and assert it in integration tests.

## 5. Schema design constraints carried forward

### Marketplace
- Build a Marketplace-owned schema lineage in a separate migration directory; do not copy the mixed Portal migration directory wholesale.
- Create the disposable `marketplace_domain` marker and assert forbidden Portal objects are absent.
- The legacy `marketplace_releases.product_id → products(id)` dependency must be removed through a reviewed Marketplace-owned identity/projection model, not by importing Portal `products`.
- Catalogue/publication reads use `marketplace_releases`, `marketplace_creators`, and the `marketplace_current_listings` projection. The publication projection must preserve source review/rights/digest invariants from the approved seller/owner workflow, or those publication paths must be explicitly disabled.
- Expand route-to-SQL inventory to include `marketplace.ts`, `marketplace-offers.ts`, `marketplace-order-acceptance.ts`, `marketplace-downloads.ts`, `marketplace-artifacts.ts`, `marketplace-opportunities.ts`, `marketplace-seller.ts`, `marketplace-reconciliation.ts`, `chess-reviews.ts`, `wardrobe-checkout.ts`, and all grant/resolve/cron paths.
- Preserve indexes, foreign keys, checks, triggers, immutable offer terms, rights/commercial-clearance checks, and publication projection integrity for every enabled feature.

### Project ICV
- Continue a separate app-owned baseline; do not copy the Portal migration chain.
- Preserve workflow/history, audit/alert, ICV registry/assignment, Governor session authorization, capability registry, orchestration, operation idempotency/immutability and MAX-LAYER invariants.
- The gateway's execution authorization depends on exact step/lease/project/workflow/assignment/ICV/capability state, reviewed parent inputs, session validity and immutable operation journal state.
- Provider billing remains disabled by default. Keep `BEEMAX_MAX_BILLED_USD=0.00`; no billable provider activation in staging.
- Close all helper SQL, trigger bodies, seed dependencies and negative authorization paths before migration generation.

## 6. Local and remote validation gates

Before any staging D1 migration:
1. Create brand-new local D1 instances for Marketplace and Project ICV.
2. Apply only app-owned migrations from an empty state.
3. Assert required tables, views, indexes, triggers, foreign keys and checks.
4. Assert forbidden Portal tables and bindings are absent.
5. Verify marker and seed states.
6. Run positive and negative route integration tests against the exact enabled route matrix.
7. Reapply migrations and test interrupted/failed migration recovery and rollback strategy.
8. Run app typecheck, unit/integration tests, worker dry-run and boundary tests on the same candidate SHA.
9. Record SQL schema snapshots and exact commit/lockfile identities in the evidence ledger.

Only then bind the three already-created isolated staging D1 databases. Remote migrations and Worker deployment must remain separate protected operations. The production database, existing Worker, legacy Cloudflare account and DNS zones remain outside this work package.

## 7. Payment and treasury boundary

Native USDC on Base remains the specified future payment rail (chain ID `8453`; USDC contract `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913`). This is a token contract, not a MAX receiving address. The actual receiving wallet/custody model, verified deposit attribution, confirmation policy, reconciliation ledger, receipts, refund/dispute policy and operational controls are not established by this schema work. Keep all real-money operations disabled until those controls are implemented and verified.

## 8. Current disposition and next actions

- Exact-head Dependency Security/SBOM: PASS at the observed SHA.
- Marketplace/MAX-CHESS CI: PASS at the observed SHA.
- Typecheck, catalogue, MAX-CORE and OpenAPI: PASS at the observed SHA.
- Runtime E2E and Cloudflare build/test: IN PROGRESS at last poll.
- Marketplace isolated DB binding and marker: NOT CONFIGURED.
- Marketplace customer-plane/control-plane service boundary: DESIGN BLOCKER.
- Marketplace and Project ICV app-owned migrations: NOT IMPLEMENTED / NOT LOCALLY VALIDATED.
- Staging Workers, remote migrations, production release, domains/DNS and payment activation: NOT DEPLOYED / NOT ACTIVATED.

**Next:** Resolve the Marketplace customer/control-plane boundary and finish route-to-SQL closure; then author and locally validate independent Marketplace and Project ICV migration sets. Re-poll CI first and preserve exact-head evidence.
