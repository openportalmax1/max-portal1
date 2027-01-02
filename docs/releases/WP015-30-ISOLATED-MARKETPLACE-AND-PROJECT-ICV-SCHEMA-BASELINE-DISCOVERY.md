# WP015.30 — Isolated Marketplace and Project ICV Schema Baseline Discovery

**Status:** DISCOVERY COMPLETE / MIGRATION BASELINES NOT YET CERTIFIED / LOCAL D1 VALIDATION NOT RUN  
**Starting commit:** `d8522799b3a3487a7f38c3fb823bcdc3ed97a98d`  
**Scope:** source and migration inspection only. No schema, runtime, Wrangler, workflow, Cloudflare resource or application-data changes.

## 1. Executive result

The existing shared migration directory cannot be copied wholesale into either isolated staging database.

The source inspection identifies a Marketplace-owned schema surface, but its current foundation migration is not independently portable as written: migration `0006_ecosystem.sql` creates Marketplace releases with a foreign key to Portal-owned `products(id)`. Marketplace also has a runtime isolation guard requiring a disposable `marketplace_domain` marker and rejecting Portal-owned tables. No numbered migration in the inspected directory creates that marker.

Project ICV has a clear minimum schema family, but the current migrations deliberately rely on a larger set of shared Portal tables and cross-table triggers. The observed dependency graph includes workflow history, security audit/alerts, ICV registry and assignments, staff sessions, capability registry, orchestration, operation idempotency, and MAX-LAYER discovery/sequential workflow state. A safe independent baseline must preserve the trigger and foreign-key invariants without importing unrelated Portal application tables.

**Decision:** Do not create or apply a guessed migration subset. Complete the transitive query/trigger/seed dependency map, design explicit app-owned baseline migrations, and validate both on brand-new local D1 databases before any staging binding or remote migration is considered.

## 2. Marketplace: source-backed schema inventory

### 2.1 Runtime entry points and route families

`apps/worker/src/marketplace-worker.ts` composes these route/service families:
- `marketplaceApi`
- `reconcilePayments` / `recoverAttempts`
- `guardedCheckout`
- `pinnedDownload`
- `storefront`
- `sellerApi`
- `chessReviews`
- `handleWardrobeCheckout`
- download grant/resolve handlers
- private Portal mission-control proxy

The worker's customer-database guard is invoked when `MARKETPLACE_DOMAIN` or `MARKETPLACE_DB` is set. It requires:
- `MARKETPLACE_DB` to be present;
- domain exactly one of `development`, `isolated-test`, or `staging`;
- no Portal `ENV`, `DB`, `SPORTS_API`, Governor token, staff credentials or staff JWT secret in the customer compartment;
- matching local/staging environment;
- row `marketplace_domain(id=1, mode='disposable')` matching the selected domain;
- absence of `staff_sessions`, `products`, `factory_runs`, and `security_audit` from the isolated database.

The staging Wrangler environment currently declares only the staging name and vars; it does not bind `MARKETPLACE_DB`, `SPORTS_API`, or `SPORTS_TELEMETRY_TOKEN`. It also retains six legacy DO exports despite no Marketplace runtime DO usage found in the previous WP015.28 trace. The staging environment must not inherit or call the production Portal service.

### 2.2 Existing Marketplace schema evidence

Observed schema objects and source dependencies:

| Schema family | Objects evidenced in existing migrations | Source/route usage or dependency |
|---|---|---|
| Customer identity | `customer_accounts`, `customer_sessions`, `login_challenges`, `sovereign_customer_sessions` | Customer auth, customer ownership, sessions |
| Catalogue/releases | `marketplace_creators`, `marketplace_releases` | Catalogue, product details, creator pages, orders, downloads |
| Commerce/library | `marketplace_orders`, `customer_library`, `marketplace_reviews`, `marketplace_downloads` | Orders, entitlement, library, reviews and delivery |
| Download audit | `marketplace_download_audits` | Download grant audit trail |
| Seller intake | `marketplace_seller_submissions`, `marketplace_seller_submission_events` | Seller upload/review workflow |
| Owner intake | `marketplace_owner_submissions`, `marketplace_owner_submission_events` | Owner upload/review workflow |
| Chess review | `chess_reviews` | Customer-scoped chess review persistence |
| Reviewed offers | `marketplace_offers`, `marketplace_offer_reviews`, `marketplace_current_offers` | Reviewed offer, acceptance and checkout terms |
| Publication projection | `marketplace_listing_revisions`, `marketplace_listing_events`, `marketplace_current_listings`, `marketplace_public_media` | Published media/listings and source approval linkage |
| Opportunities | `marketplace_opportunities`, `marketplace_opportunity_activity` | Storefront intake/opportunity workflow |
| Wardrobe | `wardrobe_products`, `wardrobe_variants`, `wardrobe_orders`, `wardrobe_order_items` | Physical-goods catalogue and checkout |

Relevant existing migration evidence:
- `0006_ecosystem.sql`: foundational Marketplace tables, but `marketplace_releases.product_id` references Portal `products(id)`; it also creates unrelated Portal objects. Not safe to apply unchanged to isolated Marketplace D1.
- `0010_marketplace_download_audits.sql`: download audit table and indexes.
- `0011_wardrobe.sql`: wardrobe catalogue/order tables.
- `0013_catalog_telemetry_sessions.sql`: includes sovereign customer sessions but also unrelated catalogue/telemetry tables.
- `0036_marketplace_seller_submissions.sql`: seller submissions and event triggers; customer FK requires customer accounts.
- `0041_chess_reviews.sql`: customer-scoped chess reviews.
- `0051_marketplace_owner_submissions.sql`: owner submissions and event triggers.
- `0058_marketplace_reviewed_offers.sql`: offer/review tables, views, order columns, immutable-terms triggers and free-entitlement trigger; references releases, creators, orders and customer library.
- `0059_marketplace_publications.sql`: publication revisions/events/views/opportunities; views reference both seller and owner submissions.

### 2.3 Marketplace migration design constraints

1. An app-owned baseline must create the disposable `marketplace_domain` marker and all enabled-route dependencies.
2. It must not create Portal `products`, `staff_sessions`, `factory_runs`, or `security_audit`.
3. The legacy `marketplace_releases.product_id → products(id)` relationship needs an explicit Marketplace-owned product identity/projection or a reviewed schema redesign. Do not silently create a Portal-shaped `products` table just to satisfy the FK.
4. Preserve all relevant triggers, indexes, checks, foreign keys and views. In particular, the publication views depend on approved seller/owner submissions and digest/rights checks.
5. Initial isolated staging schema acceptance must disable payment/settlement/provider integration. Do not bind payment providers, enable scheduled settlement, or treat synthetic payment evidence as real.
6. The mission-control proxy is a private service boundary: Marketplace staging must call Portal staging only, send its telemetry bearer secret, and project only `{ systemHealth }`. It must never route to production or expose the wider upstream response.
7. Route enablement must be explicit. If wardrobe, downloads, commerce or other route families are not included in the initial staging acceptance surface, their handlers must remain unavailable/disabled rather than relying on missing tables.

### 2.4 Marketplace items still requiring source closure

The table above is a first-pass inventory, not a certified complete dependency closure. Before migration generation, inspect every query and helper in:
- `customer-auth.ts`
- `marketplace-offers.ts`
- `marketplace-order-acceptance.ts`
- `marketplace-downloads.ts`
- `marketplace-artifacts.ts`
- `marketplace-opportunities.ts`
- `marketplace-seller.ts`
- `marketplace-reconciliation.ts`
- `wardrobe-checkout.ts`
- `chess-reviews.ts`
- `storefront.ts` and the `storefront` route implementation
- all scheduled/cron and download grant/resolve call paths.

Classify each SQL object as required, optional/disabled, or legacy-only; then test the complete enabled route matrix against a clean schema.

## 3. Project ICV: source-backed schema dependency map

The executor and orchestration code depend on these schema groups:

| Migration | Core objects/dependencies |
|---|---|
| `0021_workflow_history.sql` | `workflows`, `workflow_history`, workflow history triggers and indexes |
| `0022_security_audit.sql` | `authorization_audit`, `security_audit`, `security_alerts`; security-alert trigger writes to security audit |
| `0024_icv_registry_foundation.sql` | `icv_registry`, lifecycle events/triggers, `icv_assignments` and assignment guards; assignment references workflows |
| `0028_staff_sessions.sql` | `staff_sessions`, refresh/session/revocation/login tables; triggers write to `security_audit` and `security_alerts` |
| `0029_capability_registry.sql` | `capability_registry`, FK to ICV registry, registration seed projection and trigger |
| `0034_project_orchestration.sql` | projects, starts, steps, dependencies, results, reviews, events and state/lease/assignment/workflow triggers |
| `0035_project_icv_executor.sql` | `project_icv_operations`, operation status/idempotency/immutability triggers |
| `0048_max_layer_discovery.sql` | `orchestration_max_layer` |
| `0050_max_layer_sequential_workflows.sql` | `max_layer_sequential_projects` and replacement review trigger |

Important closure observations:
- `icv_assignments` is created with the ICV registry foundation and references `workflows`; workflow history must exist before dependent assignment/orchestration triggers are installed.
- Staff-session triggers write to `security_audit` and `security_alerts`; omitting these tables while importing session triggers makes the schema invalid or runtime writes fail.
- Orchestration triggers mutate `workflows`, `icv_assignments`, project state and event history. These are runtime invariants, not optional ancillary tables.
- The executor performs authorization queries against `staff_sessions`, validates active `icv_registry` and `capability_registry` records, and journals idempotent operations in `project_icv_operations`.
- The orchestration worker additionally uses `orchestration_events`, dependencies/results/reviews, and `orchestration_max_layer` discovery state.
- `runtime-icv-seed.sql` is a seed artifact, not a migration. Its registrations must only be applied after schema acceptance and must preserve the intended inactive/active states.

This remains a dependency map, not a runnable certified subset. Exact trigger bodies, all gateway/helper queries, seed dependencies, provider/budget Env inputs, and rollback behavior still require closure review.

## 4. Local validation and remote status

- No fresh local D1 databases were created or migrated in this discovery pass.
- No schema migration, seed, test, Wrangler config, secret, service binding, Worker, Durable Object namespace, Cloudflare resource, route, domain or data was changed.
- No remote D1 migration or Worker deployment was run.
- The three approved staging D1 databases remain separate and empty unless later independently re-verified.
- Production, legacy Cloudflare account, existing Worker and domains remain untouched.

### Exact-head CI observed at starting SHA

PR #8 remained open, draft, unmerged and mergeable at the time of inspection. For `d8522799b3a3487a7f38c3fb823bcdc3ed97a98d`:
- PR: Catalogue integrity, MAX-CORE, Workspace typecheck, Runtime demonstration E2E, OpenAPI and Marketplace/MAX-CHESS CI passed.
- PR: Dependency Security and SBOM failed; Cloudflare build/test was still in progress.
- Push: Catalogue integrity and Workspace typecheck passed; Cloudflare build/test was still in progress.
- Combined commit status returned no status entries; workflow-run results above are the authoritative observed checks.

The SBOM/security gate remains failed. The previous WP015.29 report records the known generator validation failure and audit evidence; no dependency fix is claimed here.

## 5. Next implementation gates

1. Finish Marketplace query-to-table closure and explicitly define the initial enabled route set.
2. Resolve the Marketplace product identity FK without importing Portal `products`.
3. Finish Project ICV helper/trigger/seed dependency closure and determine the minimum session/security schema that preserves authorization invariants.
4. Author independent, versioned app-owned migration directories. Do not rewrite the canonical Portal migration lineage.
5. Run both migration sets against fresh local D1 databases; assert required tables, views, indexes, triggers, foreign keys, seed states, and absence of forbidden Portal tables.
6. Run positive and negative route/integration tests, migration reapplication tests and failure/rollback tests.
7. Only after local validation, propose staging-only Wrangler bindings using the exact already-authorized D1 IDs. Keep payment providers off, service bindings private, and migration jobs separate from Worker deployment.
8. Research Source's standalone `ResearchReaderQuota` ownership/binding/migration gap remains a separate tracked dependency.

**Disposition:** WP015.30 discovery subphase complete. Independent schema implementation and local validation remain BLOCKED pending the dependency-closure and route-scope gates above. No staging Worker deployment is authorized by this report.
