# WP015.29 — Private Service Contracts and Migration-Lineage Reconciliation

**Date:** 2027-01-01  
**Repository:** openportalmax1/max-portal1  
**Starting audited head:** 3d803f78d71c2f3ac7375f6fe39f03dd2dbed3c2  
**Disposition:** CONTRACTS AND DEPENDENCY MAP DOCUMENTED; SERVICE BINDINGS, SCHEMA MIGRATIONS AND DEPLOYMENT NOT IMPLEMENTED.

## 1. Scope and safety boundary

This package converts the WP015.28 source-level ownership map into explicit service contracts and a migration dependency analysis. It is documentation-only because current staging configs do not satisfy the service and schema preconditions.

No source code, Wrangler config, GitHub workflow, secret, D1 schema, DO migration, Worker, service binding, route, hostname, domain or application data was changed. No staging Worker was deployed and no D1 migration was run. The three approved staging D1 databases remain empty. Production, domains, existing data and the legacy Cloudflare account remain untouched.

## 2. Service contract matrix

All service-to-service calls must use Cloudflare Worker service bindings. Research Source and Exa Search must remain private (workers_dev=false, preview_urls=false) with no route, custom domain or public endpoint. These are internal Worker-to-Worker APIs, not browser-facing endpoints.

### 2.1 Portal → Research Source

**Binding:** RESEARCH_SOURCE  
**Target:** beemax-research-source-staging in staging; production target is separate and requires later approval.

**Request**
- POST /search
- Content-Type: application/json
- Body: { "query": string }
- Query length: 1–400 characters after trim; body bounded to 2 KiB.
- Caller sends only a user query. Catalog and allowed domains are administrator-controlled in Research Source; caller cannot supply URLs or domain allowlists.

**Success**
- HTTP 200: { "results": ResearchResult[] }
- Each result includes url, title, source, publishedAt, accessedAt, snippet, pageStatus, pageText, truncated, contentSha256 and fetchedAt.
- Maximum selected result count: 5.
- This is curated-catalog retrieval, not a general web-search index.

**Failures**
- 400 invalid/empty/oversized query.
- 404 unsupported path or method.
- 503 source unavailable, invalid/missing catalog, missing reader binding, or retryable total failure. Retry-After may be present when quota provides one.
- Quota exhaustion can skip some selected sources while other results succeed. Current response has no explicit partial flag; callers must not infer an invalid query from an empty result.

**Ownership/security**
- Research Source alone owns WebDomainReader and, after the required change, ResearchReaderQuota.
- The standalone gateway's default Fetch handler calls searchCuratedResearch(request, env) without a quota. The embedded Portal adapter supplies RESEARCH_READER_QUOTA. Therefore simply moving the config is insufficient: standalone Env, quota binding, class export, quota migration and default Fetch invocation must be updated and tested together.
- Private service binding is the network boundary. Do not expose this endpoint publicly. Do not forward browser credentials or provider secrets.

### 2.2 Portal → Exa Search

**Binding:** BEEMAX_WEB_SEARCH  
**Target:** beemax-exa-search-staging.

**Request**
- POST /search
- Content-Type: application/json
- Body: { "query": string }
- Query length: 1–400 characters after trim; body bounded to 2 KiB.

**Success**
- HTTP 200: { "results": ExaResult[] }
- Each result includes url, title, snippet and pageStatus="not_attempted".
- At most 5 results. These are Exa Lite snippets, not verified live research-page evidence.

**Failures**
- 400 invalid query/body.
- 404 unsupported path or method.
- 429 monthly search quota exhausted (WEB_SEARCH_QUOTA_EXHAUSTED).
- 503 search disabled, missing API key/quota, quota unavailable or provider failure.
- Response is no-store. Provider credentials remain only in Exa Search secrets and are never sent to Portal.

**Ownership/security**
- Exa Search alone owns ExaSearchQuota.
- Portal must not bind EXA_SEARCH_QUOTA or hold EXA_API_KEY.
- Private service binding only; no public route or workers.dev exposure.

### 2.3 Portal → Project ICV Executor

**Binding:** PROJECT_ICV_EXECUTOR  
**Target:** portal-project-icv-executor-staging.

**Request**
- POST /execute
- Content-Type: application/json
- Required Idempotency-Key header must exactly equal stepId.
- Exact body fields: projectId, stepId, workflowId, assignmentId, icvId, capability, task, reviewedInputs.
- IDs must match the gateway's 1–120 character identifier rule; task is 1–160 characters; reviewedInputs is an array of at most 7 items; body is bounded to 64 KiB.
- Capability-to-ICV mapping is fixed: analysis → analysis-icv; writing → writer-icv; review → review-icv. Research is not an accepted execution capability in this endpoint.

**Success**
- HTTP 200: result envelope with project/step/workflow/assignment/ICV identifiers, summary and payload; payload is marked requiresReview=true.
- HTTP 202: { "status": "running" } when the same idempotent operation is already running.
- Completed idempotent replay returns the stored response, not a new provider execution.

**Failures**
- 400 invalid body, unsupported field, invalid ID, capability mapping or idempotency header.
- 404 unsupported path/method.
- 409 step not authorized/running, reviewed-input mismatch, idempotency conflict, expired execution lease or operator reconciliation required.
- 503 executor disabled, provider/budget unavailable or execution requires reconciliation.
- Do not retry a 409 uncertain outcome as a new operation. Reconciliation is operator-controlled.

**Ownership/security**
- Gateway rechecks project, workflow, assignment, ICV state, lease, reviewed dependency evidence and Governor session before provider execution and before result persistence.
- Existing handler has no separate bearer-token check; its comment states that only the private service binding can invoke it. Keep it private and ensure only Portal staging receives this binding. Database authorization checks remain mandatory. If additional callers are introduced, add caller identity before granting another binding.
- Keep provider billing disabled by default. Non-Workers-AI provider requires explicit allow-billable configuration and a positive bounded budget. Provider credentials must not be copied into Portal.
- Project results remain drafts requiring Governor review; service success is not approval or publication.

### 2.4 Marketplace → Portal staging

**Binding:** SPORTS_API  
**Target:** max-portal-staging only.

**Request**
- GET /api/sports/mission-control plus incoming query string.
- Marketplace sends Accept: application/json and Authorization: Bearer <SPORTS_TELEMETRY_TOKEN>.
- Token is stored as a secret and is not browser supplied.

**Success**
- Portal response must contain systemHealth with one of healthy, degraded or critical.
- Marketplace projects the upstream response to exactly { "systemHealth": value }; no staff activity, diagnostics or internal headers may pass through.

**Failures**
- Marketplace returns 405 for non-GET.
- 502 when service binding/token is missing or upstream payload/health is invalid.
- Failed upstream request is never converted to healthy.

**Ownership/security**
- Staging service binding must target Portal staging, never production.
- Retain telemetry bearer authorization and minimal projection. Test that extra upstream fields do not leak.
- Do not expose Portal's internal mission-control response as a public endpoint.

## 3. Staging configuration defects

### Marketplace staging

Current wrangler.marketplace.toml [env.staging] sets MARKETPLACE_DOMAIN="staging", but does not declare MARKETPLACE_DB, SPORTS_API or SPORTS_TELEMETRY_TOKEN.

Current runtime:
1. marketplace-worker.ts detects MARKETPLACE_DOMAIN or MARKETPLACE_DB.
2. It calls customerStore(env).
3. customerStore requires MARKETPLACE_DB, an exact disposable marketplace_domain marker, and absence of Portal-owned staff_sessions, products, factory_runs and security_audit tables.
4. If the database check fails, Worker returns 503 before Marketplace API can operate.
5. Mission-control proxy returns 502 without SPORTS_API and SPORTS_TELEMETRY_TOKEN.

Therefore existing Marketplace staging target is not ready to serve current runtime. A D1 binding alone is insufficient: independent Marketplace schema must include its marker and every table used by enabled Marketplace routes, while excluding Portal-owned tables. Current staging config has no such binding and no isolated schema migration. Do not remove the guard or point Marketplace at Portal DB to make a smoke test pass.

### Portal staging

Portal source supports explicit service bindings for Research Source and Project ICV; BEEMAX web search expects BEEMAX_WEB_SEARCH. Current root production config does not declare these bindings. Add them only in a separately reviewed staging config. Do not alter root production bindings.

### Research Source quota

Standalone Research Source Worker currently has no RESEARCH_READER_QUOTA binding and its default Fetch does not pass a quota to searchCuratedResearch. Quota class exists in research-reader-quota.ts, but its namespace migration is not declared in standalone config. This is a functional/security gap to close before staging readiness.

## 4. D1 migration-lineage reconciliation

### 4.1 Marketplace: create clean app-owned baseline; do not copy Portal migrations

Marketplace has an independent-database path (MARKETPLACE_DB copied to env.DB after isolation guard) and a legacy shared-DB path. Staging must use only independent path.

Existing migration directory is not a safe Marketplace bundle:
- Early migrations create and evolve Portal products, factory runs, deployments, workflow history and other Portal system tables.
- ICV migrations add Portal-owned registry/assignment structures.
- Marketplace migrations are interleaved with and sometimes depend on Portal tables such as products, security_audit, customer_accounts, marketplace_releases, marketplace_orders and customer_library.
- marketplace-preview-seed.sql is explicitly synthetic preview data and assumes a pre-existing mixed schema. It is not a schema migration or clean baseline.
- marketplace_domain is checked by customerStore, but no migration in the audited numbered directory creates it.

**Required clean Marketplace schema scope (derive from route/query inventory, then test):**
- Domain marker and disposable-mode invariant.
- Customer accounts, customer sessions and minimal customer identity/auth tables required by enabled customer routes.
- Creator and release catalogue tables/views used by storefront queries.
- Orders, customer library, downloads, reviews and checkout/pilot tables only if corresponding routes are enabled in staging.
- Seller/owner submission, publication, opportunity and chess-review tables only where those routes remain enabled.
- Required indexes, foreign keys, immutability/transition triggers and existing pilot-installed guard tables.
- No staff_sessions, Portal products, factory_runs or Portal security_audit tables; marker guard explicitly rejects them.

**Required output:** new Marketplace-owned migration directory and query-to-table inventory with migration tests against empty D1. No table list is certified complete yet. Keep settlement/payment cron disabled in staging and keep payment/provider integration outside first isolated schema acceptance run.

### 4.2 Project ICV: ordered transitive schema closure required

Project ICV gateway directly reads and writes:
- orchestration_projects, orchestration_steps, orchestration_dependencies, orchestration_results, orchestration_events, orchestration_reviews, orchestration_cancellations, orchestration_retries;
- project_icv_operations;
- workflows, icv_registry, icv_assignments, capability_registry;
- staff_sessions;
- orchestration_max_layer for MAX-LAYER discovery.

Observed migration dependencies:
- 0021_workflow_history.sql: creates workflows and history triggers.
- 0022_security_audit.sql: creates security_audit and security_alerts, referenced by later triggers.
- 0024_icv_registry_foundation.sql: creates icv_registry and icv_assignments; assignments reference workflows.
- 0028_staff_sessions.sql: creates staff session/token tables and security triggers.
- 0029_capability_registry.sql: creates capability registry and references ICV registry.
- 0034_project_orchestration.sql: creates project orchestration graph and triggers; assumes preceding workflow, session, ICV and security schema.
- 0035_project_icv_executor.sql: creates idempotent project execution operation records.
- 0048_max_layer_discovery.sql: creates orchestration_max_layer.
- 0050_max_layer_sequential_workflows.sql: adds sequential project state and replaces review trigger.

This is a dependency map, not a ready-to-run migration subset. Full trigger closure, foreign-key parents, helper queries, seed rows and provider/budget dependencies must be validated by executing candidate migration set against brand-new local D1 and running complete Project ICV test suite. Project ICV gateway uses broad Env type and provider modules as Portal; determine which provider/budget tables are needed versus environment bindings before calling schema isolated.

Existing runtime-icv-seed.sql is a seed artifact, not a migration. It registers one Research ICV active and analysis/writing/review ICVs inactive. Seed execution must be separately reviewed; no seed was applied.

### 4.3 Portal

Portal retains canonical full migration lineage for Portal-owned workflows, products, staff sessions, ICV registry, security audit, MAX-CORE, sports and other Portal services. Do not trim or reorder existing production migration history to produce staging. Staging may apply reviewed Portal-owned lineage to empty Portal staging DB after dry-run and schema tests; this WP did not run it.

### 4.4 Research and Exa

Research and Exa are Durable Object-backed and do not currently require D1 bindings. Their state is scoped to their own single-owner Durable Object classes and migration lineages. Research needs a new ResearchReaderQuota migration in addition to WebDomainReader; Exa already declares ExaSearchQuota migration v1. Do not bind their DO namespaces into Portal.

## 5. Fresh staging Durable Object migration plan

Because approved new Cloudflare account has no existing MAX// DO namespaces, staging can be established as a fresh, isolated namespace set. This does not authorize production or legacy-account changes.

Proposed staging-only migrations:
- Portal: first migration tag creates MicrokernelProcessActor, ProductFactoryActor and InstantSpaceDurableObject.
- Research Source: first migration tag creates WebDomainReader and ResearchReaderQuota after quota implementation is wired.
- Exa Search: retain its own first migration tag for ExaSearchQuota.
- Marketplace: no Durable Object classes.
- Project ICV: no Durable Object classes.

Do not deploy any class until owner config, class export, binding and migration tag are in one reviewed change and Wrangler dry-run proves class list. Do not copy Portal's legacy [exports.*] declarations into specialist Workers. Keep production config and migration history unchanged.

## 6. Contract and migration acceptance tests

### Contract tests
1. Portal→Research: valid query, empty query, malformed JSON, oversized body, invalid catalog, no allowed domains, missing reader binding, quota exhaustion, reader 5xx and partial success.
2. Portal→Exa: valid query, malformed/oversized body, missing secret, disabled service, missing quota, quota 429, provider timeout, invalid provider result and no-store headers.
3. Portal→Project ICV: exact allowed keys, unknown key rejection, ID length bounds, capability/ICV mismatch, idempotency mismatch, stale lease, unreviewed dependency, inactive ICV, expired/revoked Governor session, duplicate running request, completed replay, uncertain reconciliation, disabled executor and billable-provider denial.
4. Marketplace→Portal: missing binding/token, invalid token, non-GET, upstream 4xx/5xx, invalid health field and extra sensitive upstream fields. Assert exact minimal projection.
5. All four: ensure caller uses intended staging service binding; no public route/hostname is created; no request can fall through to production service.

### Migration tests
1. Apply each candidate app migration directory to a new empty local D1 instance.
2. Verify exact expected tables, views, indexes and triggers; verify absence of forbidden cross-app tables.
3. Run all app route/integration tests against migrated local database.
4. Test migration re-run protection, rollback plan and failure recovery; rollback scripts are currently incomplete for early Portal migrations.
5. For Project ICV, seed only synthetic identities after schema tests and assert intended active/inactive status. Never use production identity rows or data.
6. Keep remote D1 migrations a separately approved job; staging Worker deployment must not implicitly run migrations.

## 7. CI status at WP015.28 starting head

PR #8 remains open, draft and unmerged. At head 3d803f78d71c2f3ac7375f6fe39f03dd2dbed3c2:
- Passed: Catalogue integrity, Workspace typecheck, MAX-CORE, Marketplace/MAX-CHESS verification, OpenAPI and Runtime E2E.
- Failed: Dependency Security and SBOM; CycloneDX validation failure persisted.
- Still in progress at latest poll: Cloudflare build/test/E2E and push Cloudflare build/test. PR Cloudflare run had reached Playwright browser installation; push run was still in npm test.
- Marketplace production and staging deployment jobs were skipped in the preceding Marketplace CI run. No staging Worker deployment occurred.

Security/SBOM remains a release blocker. No dependency remediation was performed in WP015.29.

## 8. Change and resource ledger

**Completed:** Four service request/response contracts and failure semantics documented; Marketplace staging binding/schema defect identified; Project ICV transitive migration dependencies mapped; fresh staging DO ownership/migration plan defined; test matrix specified.

**Proposed, not implemented:** private service bindings, Research quota ownership move, Marketplace-owned D1 baseline, Project ICV isolated schema closure and staging-only DO migrations.

**Not changed:** source code, Wrangler config, secrets, workflows, D1 schema/data, DO namespaces/migrations, Worker scripts, service bindings, routes, domains or hostnames.

**Not deployed:** all five staging Workers.

**Unchanged:** three staging D1 databases remain empty; production and legacy Cloudflare account untouched; PR #8 remains draft/open/unmerged.

**WP015.29 — PRIVATE SERVICE CONTRACTS DOCUMENTED / MARKETPLACE AND PROJECT ICV SCHEMA GAPS IDENTIFIED / STAGING IMPLEMENTATION HELD FOR TESTED APP-OWNED MIGRATIONS.**

## 9. Next work package

**WP015.30 — Isolated Marketplace and Project ICV Schema Baselines**

- Build query-to-table inventory for every enabled Marketplace route and Project ICV gateway path.
- Design clean app-owned migration directories with no Portal-table leakage, then execute them against fresh local D1 databases.
- Add schema integrity, forbidden-table, seed, rollback and application integration tests.
- Deliver staging-only Wrangler diffs with exact D1 IDs and private service bindings only after schemas pass; do not deploy or run remote migrations in this WP.
