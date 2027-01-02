# WP015.28 — Durable Object Runtime Ownership and Private Service-Boundary Trace

**Date:** 2027-01-01  
**Repository:** `openportalmax1/max-portal1`  
**Audited branch head:** `04e5863e09b7d820594213ee71bddca7a4a4586b`  
**Disposition:** SOURCE-LEVEL CALL-GRAPH TRACE COMPLETE FOR PRIMARY ENTRYPOINTS; CONFIGURATION AND RUNTIME SEPARATION NOT YET IMPLEMENTED.

## 1. Scope and safety boundary

This work traces the five-app staging architecture from actual source entrypoints, Env bindings and Wrangler declarations. It does not alter Wrangler configuration, D1 schemas, DO migrations, secrets, service bindings, routes, hostnames, domains or Cloudflare resources.

The three approved staging D1 databases remain empty. No Worker was deployed. Production, domains, existing data and the legacy Cloudflare account remain untouched.

## 2. Runtime evidence and canonical ownership

| Durable Object class | Runtime evidence at audited head | Canonical target owner | Disposition |
|---|---|---|---|
| `MicrokernelProcessActor` | Portal `kernel.ts` resolves `MICROKERNEL_ACTOR` for kernel IPC. Marketplace only re-exports the class; its entrypoint contains no actor binding or call. | Portal | Confirmed Portal runtime owner; remove Marketplace re-export/exports only after migration compatibility review. |
| `ProductFactoryActor` | Portal `index.ts` uses `FACTORY_ACTOR` during scheduled reconciliation; `routes/api.ts` routes workflow decisions to the actor; `factory.ts` uses named actor instances for resource allocation. Marketplace only re-exports it. | Portal | Confirmed Portal runtime owner. |
| `InstantSpaceDurableObject` | Portal `index.ts` routes authenticated spatial WebSocket requests through `INSTANT_SPACE`. Marketplace only re-exports the class and has no corresponding binding/call. | Portal | Confirmed Portal runtime owner. |
| `WebDomainReader` | Research gateway resolves `WEB_DOMAIN_READER` by approved hostname. The same gateway is used by the Portal embedded research adapter; the standalone Research Source config also declares this class with migration `v1`. | Research Source | Single owner should be Research Source. Portal embedded mode must be replaced by a private `RESEARCH_SOURCE` service binding before removing Portal's transitional class/binding declarations. |
| `ResearchReaderQuota` | Portal's `embedded-research-source.ts` passes this namespace to `searchCuratedResearch`; the standalone Research Source config does not currently declare it. | Research Source (proposed) | Move quota use into the standalone Research Source Env/config and give it one migration lineage, or explicitly retire this quota only after equivalent quota enforcement is tested. Do not leave it split across Workers. |
| `ExaSearchQuota` | Exa gateway uses `EXA_SEARCH_QUOTA` to reserve monthly searches. Portal entrypoint re-exports the class, but Portal's BEEMAX web-search path calls `BEEMAX_WEB_SEARCH` as a service binding; no Portal runtime use of `EXA_SEARCH_QUOTA` was found. Standalone Exa config declares its own class with migration `v1`. | Exa Search | Confirmed Exa runtime owner. Portal's duplicate export/binding should be removed only with the private Exa service binding and migration lineage verified. |

### Evidence qualification

The Marketplace entrypoint (`apps/worker/src/marketplace-worker.ts`) re-exports the six classes, but the source-level scan found no actor binding lookup, `idFromName`, `getByName`, or actor RPC/fetch use for those classes. Its only relevant live cross-app actor-like dependency is the `SPORTS_API` service binding, called by `proxyMissionControl()`. This confirms that Marketplace does not need to own these DO classes at runtime. The Marketplace staging Wrangler file nevertheless repeats six class export declarations; those declarations are not evidence of a safe shared namespace and must not be deployed as a preservation shortcut.

## 3. Embedded paths and current effective behavior

### Research

- Portal imports `withEmbeddedResearchSource` and applies it in both scheduled and fetch handlers.
- The adapter preserves an explicit `RESEARCH_SOURCE` binding; otherwise it creates an in-process Fetcher only when `RESEARCH_SOURCE_EMBEDDED_ENABLED=true`, Browser and DO bindings exist, the quota is configured, and a valid catalog exists.
- Root `wrangler.toml` currently sets `RESEARCH_SOURCE_EMBEDDED_ENABLED=false` and `RESEARCH_RUNTIME_ENABLED=false`. Therefore the embedded research fallback is disabled by current production config, although the code and duplicate DO exports remain.
- The standalone Research Source gateway uses `WEB_DOMAIN_READER` and supports an optional quota argument; its standalone Env/config currently lacks the quota binding. The clean separation is to make Research Source own both reader and quota and have Portal call it through a private service binding.

### Exa search

- BEEMAX web search calls `env.BEEMAX_WEB_SEARCH.fetch(.../search)`; it does not directly call the Exa DO.
- `exa-web-gateway.ts` owns the Exa provider request and `EXA_SEARCH_QUOTA` reservation.
- Root Wrangler config currently exports and binds `ExaSearchQuota`, but the Portal BEEMAX search adapter expects a `BEEMAX_WEB_SEARCH` Fetcher and the root config does not declare that service binding.
- The clean boundary is Portal `BEEMAX_WEB_SEARCH` → private Exa Search Worker; Exa Search alone owns `ExaSearchQuota`.

### Project ICV

- Portal applies `withEmbeddedProjectICV` in both scheduled and fetch handlers.
- The adapter preserves an explicit `PROJECT_ICV_EXECUTOR` service binding; otherwise it creates an in-process Fetcher when the embedded and executor flags are true and provider/budget prerequisites pass.
- Root Wrangler config sets both `PROJECT_ICV_EMBEDDED_ENABLED=true` and `PROJECT_ICV_EXECUTOR_ENABLED=true`, and does not declare a `PROJECT_ICV_EXECUTOR` service binding. The currently configured Portal path therefore uses the embedded implementation when its provider prerequisites pass.
- The separate Project ICV Worker config points at the same gateway source but has its own D1 binding. A private Portal → Project ICV service binding can replace the embedded path, but only after the dedicated ICV database receives a reviewed schema subset and its runtime query requirements are tested.

## 4. Private service-binding target map

| Caller | Private binding | Target | Required constraint |
|---|---|---|---|
| Portal | `RESEARCH_SOURCE` | Research Source Worker | Research Source owns WebDomainReader and ResearchReaderQuota; no public route or workers.dev exposure. |
| Portal | `BEEMAX_WEB_SEARCH` | Exa Search Worker | Exa Search owns ExaSearchQuota; API key stays only in Exa service secrets; private request/response contract tests. |
| Portal | `PROJECT_ICV_EXECUTOR` | Project ICV executor Worker | Private-only execution endpoint; dedicated ICV D1 schema; retain Governor review/idempotency gates. |
| Marketplace | `SPORTS_API` | Portal Worker | Staging binding must target Portal staging, never production; keep the current minimal response projection and telemetry authorization. |

Service bindings are proposed architecture, not configured or tested yet. Research and Exa remain private. No public endpoint, workers.dev URL, route, domain or custom hostname is approved by this work.

## 5. D1 schema ownership remains a separate blocker

- Portal uses the full `apps/worker/d1/migrations` directory for its production DB.
- Marketplace currently points at the same Portal migration directory and historical production DB, but its staging D1 is isolated and empty. A Marketplace-specific schema subset must be derived from its actual queries/migrations.
- Project ICV currently points at the full Portal migration directory while using a distinct historical production D1. The gateway directly queries orchestration, ICV registry/assignment, result, operation and staff-session tables. The ICV staging schema must be derived from those dependencies and validated against the gateway's full query set.
- Research and Exa are DO-backed and currently have no D1 binding in their standalone configs.
- Do not apply the entire Portal migration directory to Marketplace or Project ICV. No migration was run in this WP.

## 6. Configuration changes required next (not applied)

1. Add explicit staging-only service bindings: Portal → Research, Exa and Project ICV; Marketplace → Portal staging.
2. Set embedded Research and Project ICV fallbacks off in the staging target after service-binding tests pass. Do not remove embedded adapters until parity/failure-mode tests prove the private service path.
3. Move ResearchReaderQuota to Research Source with an explicit SQLite migration tag and tests, or document/test a safe retirement.
4. Keep WebDomainReader owned only by Research Source and ExaSearchQuota only by Exa Search. Reconcile Portal's legacy `[exports.*]` declarations with modern `[[migrations]]` history before any class removal or namespace transition.
5. Remove Marketplace's redundant DO class exports and staging `[env.staging.exports.*]` declarations only after verifying no deployed Marketplace namespace data needs preservation. No shared namespace assumption.
6. Make Marketplace staging `SPORTS_API` point only to Portal staging and remove the production-target dependency from staging config.
7. Create reviewed per-app D1 migration subsets for Portal, Marketplace and Project ICV.
8. Add integration tests for service-binding auth, request/response contracts, timeout/failure behavior, and the no-public-route condition.
9. Keep D1 migrations as separately approved jobs; keep production deployment behind a separate exact-SHA approval gate.

## 7. Exact-head CI update

At the first poll of PR head `04e5863e09b7d820594213ee71bddca7a4a4586b`, typecheck, MAX-CORE, Catalogue integrity and OpenAPI passed; Runtime E2E, Cloudflare build/test and Marketplace CI were running; Dependency Security and SBOM failed.

A later job-level poll confirmed:
- Runtime demonstration E2E: passed.
- Marketplace & MAX-CHESS verification: passed; production and staging deployment jobs were skipped.
- Dependency Security and SBOM: failed at CycloneDX generation/validation after both full and production npm audit steps succeeded. The critical/high enforcement step was skipped because the SBOM validation step failed.
- Cloudflare build/test: still running at the latest poll; typecheck and build steps passed, unit tests were running, subsequent dry-runs/E2E steps were pending.
- Push-triggered typecheck and Catalogue integrity passed; push Cloudflare build/test was not yet complete.

The SBOM/security release gate remains failed. No vulnerability remediation or dependency change was made in this WP.

## 8. Change and resource ledger

**Completed:** Source-level call-graph trace for Portal, Marketplace, Research Source, Exa Search and Project ICV entrypoints; ownership proposal; private service-binding map; per-app schema blockers recorded.

**Proposed:** Single-owner DO configuration and private service integrations listed above.

**Not changed:** Source code, Wrangler configs, GitHub workflows, secrets, D1 schemas, DO migrations, Worker scripts, service bindings, routes, hostnames, domains or application data.

**Not deployed:** All five staging Workers.

**Unchanged:** Three approved staging D1 databases remain empty; production and legacy account untouched; PR #8 remains draft/open/unmerged.

**WP015.28 — RUNTIME OWNERSHIP TRACE COMPLETE / PRIVATE SERVICE DESIGN PROPOSED / CONFIGURATION AND DEPLOYMENT HELD FOR MIGRATION-LINEAGE AND SCHEMA GATES.**

## 9. Next work package

**WP015.29 — Private Service Contracts and Migration-Lineage Reconciliation**

- Define typed contracts and failure semantics for Portal→Research, Portal→Exa, Portal→Project ICV and Marketplace→Portal staging.
- Resolve ResearchReaderQuota ownership and reconcile modern DO migration tags with Portal's legacy exports without risking existing namespace data.
- Produce query-derived Marketplace and Project ICV D1 migration subsets with tests.
- Deliver reviewed staging-only Wrangler diffs and contract tests; do not deploy until all dry-runs and exact-head CI pass.
