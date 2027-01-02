# WP015.32 — Candidate CI and Isolated Schema Implementation Reconciliation

**Date:** 2027-01-01  
**Repository:** `openportalmax1/max-portal1`  
**Branch:** `wp015-13/max-chess-intelligence-recovery`  
**PR:** #8 (draft, open, unmerged)  
**Disposition:** CI PARTIAL / MARKETPLACE SCHEMA HARNESS EXISTS BUT NOT YET CERTIFIED / PROJECT ICV SUBSET NOT IMPLEMENTED / NO REMOTE MIGRATIONS OR DEPLOYMENT

## 1. Exact candidate CI state

The candidate head inspected at the start of this work was `dd03b996da52e06c78bc767f637f7ceffd43eae3`.

On that exact PR head, these workflows completed successfully:
- Dependency Security and SBOM — run `53183841613`
- Catalogue integrity — run `53183841633`
- MAX-CORE checks — run `53183841620`
- OpenAPI checks — run `53183841582`
- Marketplace & MAX-CHESS CI — run `53183841589`
- Workspace typecheck — run `53183841577`

Two workflows remained in progress at the last poll:
- Cloudflare build, test and deploy — run `53183841591`; `npm ci`, workspace typecheck and build passed; `npm test` was still running. OpenAPI runtime checks, Wrangler dry-runs, browser installation and E2E remained pending in that job.
- Runtime demonstration E2E — run `53183841602`; install, Portal Pages build and Chromium installation passed; `npm run test:e2e` remained in progress.

These results do not establish complete candidate CI success. They do not authorize a merge or deployment. PR #8 remained draft/open/unmerged.

## 2. Marketplace migration implementation discovered

The branch already contains an isolated Marketplace schema composition harness:
- `scripts/marketplace-schema.mjs` partitions the shared migration lineage into Portal and disposable Marketplace migration sets.
- `scripts/marketplace-isolated.mjs` constructs fresh Miniflare D1 instances for development and restricted staging fixtures without selecting a Wrangler config or persistent database.
- `scripts/verify-marketplace-schema.py` compares an exported target snapshot with a separate independently approved reference, including schema objects, columns, foreign keys, indexes and migration history.
- Existing integration/acceptance tests cover Marketplace isolation, customer journey, seller submissions, reviewed offers, payment safety and response-loss recovery.

The Marketplace partition currently selects migration families `0010`, `0011`, `0036`, `0037`, `0041`, `0051`, `0058` and `0059`, and specially partitions `0006_ecosystem.sql`. It also removes the legacy `sovereign_customer_sessions` object from the Portal side of `0013_catalog_telemetry_sessions.sql`; legacy sovereign sessions are not copied into the new customer domain.

The special `0006` split constructs a disposable `marketplace_domain` marker and a Marketplace-owned `marketplace_factory_refs` projection, then rewrites the original Marketplace release product reference to that projection. This is a reviewed schema adaptation rather than a blind application of the Portal-owned `products` table. The split also retains the Marketplace release/creator and customer commerce structures needed by the isolated runtime.

The Marketplace domain guard in `apps/worker/src/marketplace-domain.ts` requires:
- a disposable domain of `development`, `isolated-test` or `staging`;
- `MARKETPLACE_DB` and an exact `ENVIRONMENT` match;
- a matching `marketplace_domain(id=1, mode='disposable')` marker;
- no Portal `ENV`, `DB`, `SPORTS_API`, Governor token, staff credentials or staff JWT secret;
- absence of Portal-owned `staff_sessions`, `products`, `factory_runs` and `security_audit` objects.

The worker composes routes from the Marketplace API, seller API, storefront/opportunity surface, chess reviews, wardrobe checkout, download grant/resolve, guarded checkout/recovery and private mission-control proxy. The customer store guard is a useful compartment boundary, but route composition alone is not evidence that every route's transitive query, schema and secret dependencies are closed.

## 3. Marketplace dependency closure — remaining certification

Source inspection confirms the following direct schema dependencies:
- Core catalogue/customer commerce: `marketplace_creators`, `marketplace_releases`, `customer_accounts`, `customer_sessions`, `login_challenges`, `marketplace_orders`, `customer_library`, `marketplace_reviews`, `marketplace_downloads`.
- Download audit: `marketplace_download_audits` (migration `0010`).
- Wardrobe: `wardrobe_products`, `wardrobe_variants`, `wardrobe_orders`, `wardrobe_order_items` (migration `0011`).
- Seller intake and immutable event trail: `marketplace_seller_submissions`, `marketplace_seller_submission_events` and three event triggers (migration `0036`).
- Customer chess reviews: `chess_reviews` (migration `0041`).
- Owner intake and immutable event trail: `marketplace_owner_submissions`, `marketplace_owner_submission_events` and three event triggers (migration `0051`).
- Reviewed offers: `marketplace_offers`, `marketplace_offer_reviews`, `marketplace_current_offers`, order acceptance columns, offer revision triggers and free-entitlement trigger (migration `0058`).
- Publications/opportunities: `marketplace_listing_revisions`, `marketplace_listing_events`, `marketplace_current_listings`, `marketplace_public_media`, `marketplace_opportunities`, `marketplace_opportunity_activity`, publication and opportunity triggers (migration `0059`).

The exact initial route allowlist is not yet certified. In particular:
- The worker exposes more than the catalogue-only surface; seller, owner, storefront, downloads, wardrobe, chess reviews and purchase paths have separate data, identity, storage, provider and authorization requirements.
- `customer-auth.ts` relies on the customer identity service for sign-in and stores customer sessions in the bound database. The identity service and callback origin must be staging-only.
- The purchase API is staging-gated, but enabling the route does not by itself enable a safe provider. Paid checkout requires a sandbox-only `PAYMENTS` service and verified test-mode receipt/reconciliation behavior. No live payment provider or production settlement is approved by this schema work.
- Download routes require a dedicated signing secret, artifact storage/manifest/revocation dependencies and the correct audit tables; they must remain disabled until those are independently configured and tested.
- Wardrobe physical-goods checkout currently rejects nonzero carts because no provider-verified settlement flow exists. Do not treat a `PAID` row for a free cart as proof of payment capability.
- Marketplace publication views depend on seller/owner submissions being approved with rights confirmed and the expected content digest; preserve these constraints and triggers.
- The Marketplace→Portal mission-control proxy must remain a private service binding to Portal staging only and return only the `systemHealth` projection.

The harness itself is not yet a certified migration baseline until the actual repository test run and fresh local D1 checks establish all expected tables, views, indexes, triggers, foreign keys, checks, forbidden-table absence, replay behavior and rollback/reapply behavior. No local or remote schema mutation is asserted by this report.

## 4. Project ICV migration dependency closure

Source-level dependency review reconfirms:
- `0021_workflow_history.sql`: `workflows`, `workflow_history`, indexes and create/transition triggers.
- `0022_security_audit.sql`: `authorization_audit`, `security_audit`, `security_alerts`, indexes and alert lifecycle trigger.
- `0024_icv_registry_foundation.sql`: `icv_registry`, lifecycle events/triggers, `icv_assignments`, assignment guards and immutable-state triggers. Assignments reference workflows and active ICV registry entries.
- `0028_staff_sessions.sql`: `staff_sessions`, refresh tokens/rotations/replays, revocations and login attempts. Trigger bodies write to `security_audit` and `security_alerts`.
- `0029_capability_registry.sql`: capability registry and its ICV registry dependency/seed projection.
- `0034_project_orchestration.sql`: project/step/dependency/result/review/event records, leases, assignments and workflow mutations.
- `0035_project_icv_executor.sql`: idempotent operation journal and status/immutability guards.
- `0048_max_layer_discovery.sql` and `0050_max_layer_sequential_workflows.sql`: MAX-LAYER metadata and sequential workflow/review triggers.

This remains a dependency map, not a certified runnable migration subset. The executor's helper queries, provider/budget Env requirements, trigger closure, runtime seed behavior, migration history and rollback/failure semantics still need to be inspected and tested as one isolated Project ICV database. The full Portal migration directory must not be attached to Project ICV merely to satisfy missing dependencies. No standalone Project ICV migration directory or independently validated local D1 baseline is established here.

## 5. Research and Exa service ownership

The prior ownership decision remains:
- Portal owns `MicrokernelProcessActor`, `ProductFactoryActor` and `InstantSpaceDurableObject`.
- Research Source owns `WebDomainReader` and, pending quota tests, `ResearchReaderQuota`.
- Exa Search owns `ExaSearchQuota`.
- Marketplace and Project ICV own no Durable Object classes.

The standalone Research Source quota gap remains a coordinated code/binding/migration change; do not deploy its current standalone configuration as if quota enforcement were complete.

## 6. Infrastructure and release boundary

The only approved Cloudflare target is the connected new account `3967f13e9c6ce899f4e177c113734a1e`. The three staging D1 database IDs remain the previously verified isolated resources:
- Portal: `6d4cfe66-6dd0-4fbc-a4ae-ae2338602598`
- Marketplace: `6ccc577c-aece-449f-b4b2-825c1dc616fe`
- Project ICV: `6b3450ee-9fd3-431e-b4c3-df1a52a6d600`

This report did not re-list or mutate those resources. Do not infer that any schema has been applied. No Worker deployment, Durable Object namespace migration, DNS/route/custom domain, secret creation, payment activation, production migration, production deployment, merge or live-money action occurred.

## 7. Next execution gates

1. Finish and record the two in-progress exact-head CI runs. Diagnose any failure before advancing the candidate.
2. Execute the existing Marketplace isolated/restricted harness and migration tests on a fresh local D1 instance. Compare the resulting schema against an independently generated reference, not a snapshot of itself. Correct any discrepancy in a dedicated change and rerun the entire test matrix.
3. Complete Marketplace query/helper closure and publish an explicit route allowlist. Initially omit paid checkout, settlement, download delivery, wardrobe paid checkout and any staff/operator route until their independent staging bindings and acceptance tests pass.
4. Build a Project ICV-owned migration directory from the reviewed transitive dependency closure. Include all required trigger bodies, foreign keys, indexes, views and seeds; prove forbidden Portal-table absence and operation idempotency/replay.
5. Wire isolated staging configs to the exact D1 IDs and private service bindings. Keep payments/provider credentials absent unless sandbox-only integration tests require a dedicated test adapter.
6. Keep remote D1 migrations as a separate protected action from Worker deployment. Apply only after local evidence, target re-listing, migration checksum review and rollback/recovery plan.
7. Deploy the five applications to staging only after their code, database and Durable Object ownership contracts are closed. Validate service-to-service isolation and app acceptance. Production remains a later exact-SHA promotion with reviewed domain ownership, rollback and operational controls.

**Final status:** WP015.32 SOURCE RECONCILIATION COMPLETE / CANDIDATE CI PARTIAL / MARKETPLACE HARNESS FOUND, NOT YET CERTIFIED / PROJECT ICV SCHEMA IMPLEMENTATION STILL OPEN / NO REMOTE MUTATIONS.
