# WP015.34 — Isolated Staging Schema and Route-Boundary Implementation

**Starting PR head:** `b105754e06034fb61e42b7dca07b908fb0d8e02f`  
**Implementation head before this report:** `655b8481c546fe0b115e5aa7c8f8d35715ecdda2`  
**PR:** #8 — open, draft, unmerged  
**Scope:** independent Project ICV staging controls, Marketplace catalogue-only staging boundary, exact-head CI expansion.

## 1. Project ICV — independent D1 baseline

The repository already contains two app-owned migrations under `apps/project-icv/d1/migrations`:
- `0001_project_icv_operations.sql`: idempotency journal, status index and immutable terminal-state triggers.
- `0002_workers_ai_accounting.sql`: Workers AI neuron reservations, BEEMAX call accounting and provider observations.

The journal has no foreign keys to Portal tables. This is intentional: Portal remains the authority for workflows, assignments, sessions and capabilities, and the executor receives a short-lived Portal-signed assertion. A cross-database foreign key would be false assurance and would require copying Portal state into the executor database.

Existing `tests/migrations/project-icv-isolation.spec.mjs` runs both migrations in a fresh in-memory SQLite database and checks:
- required executor-owned tables;
- absence of Portal-owned workflow, session, registry, assignment, audit, product and Factory tables;
- foreign-key integrity;
- operation terminal-state immutability;
- neuron reservation and provider-observation persistence.

Added an additional Vitest suite, `tests/migrations/project-icv-isolated-schema.spec.ts`, using a dedicated isolated D1 test binding. It validates the first migration's exact table inventory, no foreign keys, columns, status index, legal terminal transitions and rejection of invalid states/JSON.

### Staging controls
- `wrangler.project-icv.staging.toml` binds only to `max-project-icv-staging-db` (`6b3450ee-9fd3-431e-b4c3-df1a52a6d600`) in the new Cloudflare account.
- The executor has `workers_dev=false`, preview URLs disabled, zero billed budget, billable-provider execution disabled and `PROJECT_ICV_EXECUTOR_ENABLED=false`.
- Portal staging's executor feature flag is also set to false. Its private service binding is retained for later integration, but cannot trigger execution while the flag is off.
- CI already dry-runs the isolated executor staging config and executes the Node/SQLite isolation test.

**Disposition:** app-owned schema and fail-closed staging config are implemented; exact-head CI verification is pending. No remote D1 migration or Worker deployment occurred. HMAC secret distribution, Portal-to-executor integration and staged request/replay/cancellation acceptance remain required before enabling execution.

## 2. Marketplace — catalogue-only staging boundary

The Marketplace staging Worker now has an explicit allowlist enforced before any route handler:
- `GET /api/products`
- `GET /api/games`, `/api/apps`, `/api/art`, `/api/media`, `/api/sports`, `/api/institute`
- `GET /api/products/:slug`
- `GET /api/creators/:slug`

All other staging API routes are denied, including customer identity/session, account, checkout/orders, payment, downloads, wardrobe, seller/owner intake, staff/operations and mission-control. The allowlist rejects non-GET methods and malformed/nested routes.

Added `apps/worker/test/marketplace-staging-boundary.test.ts` for positive and negative route cases. Updated the Marketplace staging and independence acceptance tests so they expect identity and mission-control to remain unavailable in catalogue-only staging.

Removed the `PORTAL_MISSION_CONTROL` service binding from `wrangler.marketplace.staging.toml`. Marketplace staging no longer has a broad Portal control-plane connection. The worker's proxy implementation remains available for a later, separately reviewed integration, but is not bound in this staging target.

The existing migration exporter `scripts/export-marketplace-staging-migration.mjs` partitions the Marketplace schema into `apps/marketplace/d1/migrations/0001_marketplace_staging.sql`, including a disposable domain marker and Marketplace-owned product-reference projection. Added `tests/migrations/marketplace-isolated-schema.spec.mjs` to execute the generated migration in a fresh in-memory SQLite database and check:
- required Marketplace/customer-domain tables;
- absence of Portal-owned `products`, `staff_sessions`, `factory_runs`, `security_audit` and `access_audit`;
- foreign-key integrity and Marketplace-owned release references;
- disposable staging marker;
- publication/offer views and critical triggers.

The Cloudflare CI candidate job now runs this schema test immediately after generating the migration. The Marketplace staging config remains bound to the isolated Marketplace D1 ID `6ccc577c-aece-449f-b4b2-825c1dc616fe` in the new account. Its public workers.dev hostname is still configured, but the Worker route allowlist makes the API catalogue-read-only; no deployment has occurred.

**Disposition:** route-boundary code and local schema test are committed; exact-head CI must pass before the generated migration can be considered certified. No payment, settlement, customer sign-in, download, fulfilment, or mission-control route is enabled in staging. No remote migration or deployment occurred.

## 3. Portal staging configuration and integration posture

- Added a Portal staging Wrangler dry-run to Cloudflare CI.
- Portal staging's `PROJECT_ICV_EXECUTOR_ENABLED` flag is now false to match the disabled executor target.
- Research Source and Exa Search staging targets remain private and disabled/fail-closed as previously configured.
- Portal staging D1, Marketplace staging D1 and Project ICV staging D1 remain separate resources; no cross-app D1 binding was added.

## 4. Exact-head verification state

At the time this report was prepared, the latest observed implementation head was `655b8481c546fe0b115e5aa7c8f8d35715ecdda2`. Its new PR checks were queued/pending. The earlier parent-head successes are not accepted as proof for this implementation head.

The latest previously completed exact-head evidence still confirms:
- WebCrypto BufferSource typecheck correction passed on its earlier exact SHA.
- MAX-CORE passed on that earlier SHA.
- Catalogue integrity and OpenAPI checks passed on that earlier SHA.
- Runtime E2E and Cloudflare build/test had not completed at that observation.
- Marketplace CI and Dependency Security/SBOM runs were cancelled, not passed.

The CycloneDX/security workflow cancellation/failure remains an independent release gate. It must complete successfully on an exact current head; prior historical npm audit results are not cleared by this work.

## 5. Not performed

- No remote staging D1 migrations.
- No Worker upload/deployment.
- No production D1, Worker, DNS, custom domain, route, secret, or data mutation.
- No production or live-money/payment activation.
- No PR merge or MAX-CHESS R1 release approval.

## 6. Next gates

1. Poll all CI on the current exact PR head; inspect logs and fix only verified failures.
2. Confirm the Marketplace exporter + SQLite schema test passes on the exact head, including view compilation and FK checks.
3. Complete Marketplace customer route integration tests under the staging allowlist.
4. Validate Portal staging and all specialist staging dry-runs; confirm DO ownership and private service bindings.
5. Re-list all three staging D1 resources and verify they remain empty before applying their independently owned migration sets.
6. Apply staging migrations only after exact-head CI and fresh local schema validation pass; deploy specialists before Portal so private service targets exist.
7. Keep Project ICV disabled until the Portal HMAC secret and signed-request integration pass; keep Marketplace public surface catalogue-only.
8. Resolve the Dependency Security/SBOM gate and separate the production migration job from Worker deployment before production promotion.

**Disposition:** WP015.34 IMPLEMENTATION COMMITTED / EXACT-HEAD CI PENDING / STAGING MIGRATION AND DEPLOYMENT NOT YET PERFORMED / PRODUCTION UNTOUCHED.
