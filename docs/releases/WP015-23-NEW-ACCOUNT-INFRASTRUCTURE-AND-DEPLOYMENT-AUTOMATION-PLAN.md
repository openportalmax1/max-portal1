# WP015.23 — New-Account Infrastructure Architecture and Deployment Automation Plan

**Date:** 2027-01-01  
**Repository:** `openportalmax1/max-portal1`  
**Branch:** `wp015-13/max-chess-intelligence-recovery`  
**Starting revision:** `e3970bfc7f50affc557da8584a1dad684aceaf2d`  
**Related PR:** #8 (open, draft, unmerged)  
**Authoritative Cloudflare account:** `3967f13e9c6ce899f4e177c113734a1e`  
**Connected identity:** `openportalmax1@proton.me`

## 1. Objective and deployment authority

The user has confirmed that all MAX// deployment operations use the new connected Cloudflare account. The legacy account is not an operational target. This plan therefore treats the new account as the only Cloudflare authority and treats legacy account IDs embedded in old source configuration as stale values to be removed through a reviewed change.

The goal is not to create each deployment manually. It is to define repeatable application/environment targets and let GitHub Actions build, test, and deploy them automatically to Cloudflare, with release approvals only where required.

This work package is an architecture and automation design based on a fresh read-only account inventory and source/workflow inspection. It does not provision resources or change deployment configuration. Production deployment, D1 migrations, resource creation, domain/DNS changes, secrets, billing or live-money operations were not performed.

## 2. Fresh new-account inventory

Direct read-only API calls against the new account returned:

| Resource | Observed |
|---|---|
| Workers | 1: `max-portal1` |
| Pages projects | 0 |
| D1 databases | 0 |
| KV namespaces | 0 |
| Durable Object namespaces | 0 |
| Queues | 0 |
| Workflows | 0 |
| R2 | Not enabled / not inventoried |
| DNS zones | 0 discovered in the prior complete account inventory |

The only Worker, `max-portal1`, was created from `dash_template`, has no assets, no discovered resource/service bindings, no custom domain or route, and workers.dev is disabled. It is not the repository's configured `max-portal` Worker and is not proven to host a MAX// application. Preserve it as an isolated account artifact; do not overwrite or delete it as part of this work.

No current app database, Pages project, DO namespace or public app route was discovered. The target architecture below is therefore a proposed resource map, not a statement that those resources already exist.

## 3. Application deployment architecture

### 3.1 Canonical pattern

Use one Worker with bundled static assets for each application that already has an integrated Worker entry point and Vite asset build. This avoids maintaining two competing public frontends for the same app.

- Portal-OS1: `apps/worker/src/index.ts` + `apps/pages/dist` assets.
- MAX Marketplace / MAX-CHESS: `apps/worker/src/marketplace-worker.ts` + `apps/marketplace/dist` assets.
- BEEMAX research source: `apps/worker/src/research-source-gateway.ts`.
- BEEMAX Exa search: `apps/worker/src/exa-web-gateway.ts`.
- Project ICV executor: `apps/worker/src/project-icv-gateway.ts`.

The existing package scripts also declare standalone Pages deployments (`portal-os1`, `max-games`). Those are duplicate deployment surfaces relative to the Worker Assets configurations. Do not create Pages projects or deploy those scripts in parallel unless a separate Pages/API split is deliberately selected. The default plan is Worker Assets as the canonical app surface; revisit only if an architecture review shows a hard requirement for independent Pages hosting.

### 3.2 Proposed target map

Worker names below are proposed logical names. They must be reconciled against Cloudflare naming constraints and code/config review before provisioning.

| Application | Staging Worker | Production Worker | Data / state boundary | Public exposure |
|---|---|---|---|---|
| Portal-OS1 | `max-portal-staging` | `max-portal` | Dedicated Portal staging and production D1 databases; Portal-owned DO classes only | Staging workers.dev smoke URL; production custom domain after domain/zone is established |
| MAX Marketplace / MAX-CHESS | `marketplace-staging` | `marketplace` | Dedicated Marketplace staging and production D1 databases; no implicit Portal DB sharing | Staging workers.dev smoke URL; production custom domain after domain/zone is established |
| Project ICV executor | `portal-project-icv-executor-staging` | `portal-project-icv-executor` | Dedicated ICV staging and production D1 databases; private service access only | No public workers.dev/custom domain; internal service contract only |
| BEEMAX research source | `beemax-research-source-staging` | `beemax-research-source` | Its own WebDomainReader Durable Object namespace per environment; no D1 unless later required | Private/internal; browser-rendering capability governed by binding and account entitlements |
| BEEMAX Exa search | `beemax-exa-search-staging` | `beemax-exa-search` | Its own ExaSearchQuota Durable Object namespace per environment; provider credentials as secrets | Private/internal; no public route by default |

Proposed D1 names:
- `max-portal-staging-db` and `max-portal-production-db`.
- `max-marketplace-staging-db` and `max-marketplace-production-db`.
- `max-project-icv-staging-db` and `max-project-icv-production-db`.

These are names only; no database IDs exist yet. Provisioning must create distinct staging and production databases. Marketplace and Project ICV must not inherit Portal data or schema merely because they share a repository.

### 3.3 Durable Object ownership

The current root Wrangler configuration declares six classes: `MicrokernelProcessActor`, `ProductFactoryActor`, `InstantSpaceDurableObject`, `ExaSearchQuota`, `WebDomainReader` and `ResearchReaderQuota`. The specialist configs separately declare `WebDomainReader` and `ExaSearchQuota`. Marketplace staging exports several of the same classes without binding them.

This is an ownership ambiguity, not a basis to provision duplicate namespaces blindly. Before provisioning, perform a code-level binding/call-graph audit and assign each stateful class one canonical Worker owner per environment. Bind consumers through explicit service contracts. SQLite DO migrations must be versioned and applied only to their owning Worker/environment. No existing namespace ID is available in the new account.

## 4. Account and configuration source of truth

- Cloudflare account ID must be supplied centrally through GitHub environment configuration/secrets, not duplicated as a hardcoded account ID in application TOML.
- `CLOUDFLARE_API_TOKEN` must be an environment-scoped, least-privilege token with only the product permissions required by that deployment job.
- Remove stale legacy account ID literals from `wrangler.toml`, `wrangler.marketplace.toml`, application vars and CI scripts only in a reviewed configuration change after the new resource IDs have been created and recorded.
- Do not copy old D1 IDs into the new account; new D1 databases have new IDs and empty initial state.
- Do not store provider keys, signing keys, download secrets or telemetry tokens in `[vars]`; use Cloudflare Worker secrets and GitHub environment secrets.
- Keep non-public specialist Workers without workers.dev, preview URLs, custom domains or routes unless a reviewed interface requires exposure.

## 5. Automated deployment lifecycle

### Pull request — verify only
1. Install exact lockfile.
2. Run workspace typecheck, unit/integration tests, OpenAPI checks, app-specific builds and browser tests.
3. Run Wrangler dry-run for every app config/environment.
4. Validate deployment manifest/resource map and verify the target account ID is the new account.
5. No resource mutation, remote D1 migration or deployment from a pull request.

### Merge to main — staging automation
1. Build immutable artifacts once and attach them to the exact commit SHA.
2. Deploy the affected app(s) to their isolated staging Worker using GitHub environment `staging`.
3. Run smoke, API contract, identity/RBAC, app-specific acceptance and database compatibility tests.
4. Record deployed Worker version IDs, artifact digests, resource IDs and test evidence.
5. If a staging deployment or acceptance test fails, stop promotion and retain the previous stable version.

### Production promotion — controlled automation
1. Promote the already-tested artifact from the exact approved SHA; do not rebuild different bytes for production.
2. Require GitHub `production` environment approval and an immutable approved-SHA variable.
3. Check current `main` SHA, staging evidence, security gates, target account ID and deployment manifest before the deploy step.
4. Deploy Worker version, verify health and smoke tests, and retain the prior version for rollback.
5. Keep D1 migration as a separate explicit gate with backup/export, compatibility review and rollback evidence. Do not run schema changes automatically as a side effect of every application deploy.

### Reusable workflow architecture
Create one reviewed reusable GitHub Actions workflow (or a small set split by Worker vs Pages if later required) with parameters for:
- application ID and Wrangler config;
- staging/production environment;
- build artifact path and digest;
- Worker name and resource manifest;
- required tests and health-check URL;
- D1 migration policy (disabled by default);
- production approval and exact-SHA gate.

Application workflows should call this reusable workflow rather than maintain subtly different deployment logic. A checked-in deployment manifest should enumerate the five applications, their config paths, environment names, bindings, secrets by name (never values), tests and release policy. CI should fail closed if a target resource is missing or if the target account differs from the authoritative account.

This replaces ad hoc manual deployment creation with repeatable deployment jobs. A one-time, approved infrastructure provisioning step is still required to create the target resources.

## 6. Existing CI state and automation gaps

At exact candidate head `e3970bfc7f50affc557da8584a1dad684aceaf2d`, latest PR workflow results observed:

| Workflow | Result |
|---|---|
| Catalogue integrity | PASS |
| Workspace typecheck | PASS |
| MAX-CORE checks | PASS |
| Runtime demonstration E2E | PASS |
| OpenAPI checks | PASS |
| Marketplace & MAX-CHESS CI | PASS |
| Dependency Security and SBOM | FAIL — CycloneDX validation step |
| Cloudflare build/test | IN PROGRESS at last check |

The Cloudflare build/test workflow is still verification-only on this candidate branch. Its production job is conditioned on `main` plus release approval; the candidate branch does not satisfy that condition.

Current automation is not yet a complete deployment system for all five applications. Portal and Marketplace have partial/gated Worker deploy jobs; standalone Pages scripts are manual and duplicate Worker Assets delivery; Project ICV, research-source and Exa-search have dry-run checks but no complete staging/production deploy pipelines. The root config has no staging environment. The Marketplace workflow's production job uses manual dispatch plus approval. These paths should be consolidated after resource ownership is resolved.

## 7. Security evidence discovered during the latest CI run

Dependency workflow run `53174977336` analyzed exact head `e3970bfc7f50affc557da8584a1dad684aceaf2d`. Exact lockfile SHA-256 recorded by the workflow: `53d152969133c74f9be2a7786f6feb4ae0af8e590e649ee60f8fc17dd4d52ff8`.

- Full `npm audit --json`: 7 vulnerable package entries — 1 critical, 4 high, 1 moderate, 1 low.
- Production-only `npm audit --omit=dev --json`: 1 low severity finding, Hono.
- Direct affected packages/locked versions: Vite 8.3.5 (critical, dev tooling), Hono 4.13.23 (low, production), Wrangler 4.152.0 (high aggregate via Miniflare), `@cloudflare/vitest-plugin` 1.4.7 (high aggregate via Miniflare/Wrangler).
- Transitive affected packages/locked versions: Miniflare 5.20261019.2-beta (high), semver 7.8.5 (moderate), ws 8.23.1 (high).
- Identified advisory references include GHSA-p4f5-76q4-ffq7 (Vite), GHSA-fchq-xxfc-3c5m (Hono), GHSA-rfgr-cjwv-66j6 (semver), and GHSA-rx28-c24h-x234, GHSA-w7p6-25gg-jppr, GHSA-8862-65x6-997w, GHSA-25qv-j4h4-x525 (ws).
- The audit JSON artifact uploaded successfully. CycloneDX generation/validation failed with `ERROR | cannot validate BOM`; the artifact contained the two audit JSON files and stderr/exit-code evidence, but no generated CycloneDX file. SBOM is therefore still unverified.
- No dependency changes or automatic `npm audit fix` were applied. Security gate remains FAIL until advisory paths, patched versions, reachability and regression risk are reviewed and a valid SBOM is generated.

The 7 full-tree findings should not be described as 7 production vulnerabilities: the production-only audit reports one low-severity Hono finding. Conversely, a low-only production audit does not waive the critical/high development-toolchain findings, because those tools run in build and CI environments.

## 8. Provisioning gates and current stop point

Before any resources are created:
1. Complete the Durable Object ownership/call-graph audit and finalize the app manifest.
2. Confirm the canonical Worker names and whether the existing `max-portal1` dashboard Worker is to remain isolated (default: leave untouched).
3. Confirm whether Worker Assets is the accepted canonical frontend delivery model (recommended based on current configs) or whether separate Pages projects are required.
4. Establish the production domain/zone; none is currently present in the account inventory. Do not invent a domain or create DNS records.
5. Confirm the D1 ownership/schema plan, empty-database initialization, backup/export and migration policy.
6. Review Worker AI, Browser Rendering and other product entitlements/limits and expected cost exposure.
7. Create least-privilege GitHub/Cloudflare environment secrets and production approval rules without exposing secret values.
8. Authorize a bounded staging-only provisioning operation, with exact resource names and a resource-by-resource change list.

Only after staging resources are provisioned and independently inventoried should the Wrangler configs and reusable deployment workflow be changed to target them. Production resources and migration remain separately gated.

## 9. Disposition

**WP015.23: ARCHITECTURE DEFINED / PROVISIONING NOT STARTED / AUTOMATION PARTIAL.**

The new account is confirmed as the sole target. A five-application, two-environment deployment model and reusable GitHub Actions lifecycle are specified. Existing CI already triggers automatically, but it does not yet deploy every application/environment. The target account is currently missing the app resources; no workflow can successfully publish the configured applications until those resources and bindings exist.

No Cloudflare resources, DNS records, secrets, Wrangler configs, databases, namespaces, workflows or application deployments were changed. No migrations, production releases, merges or live-money operations were performed.

