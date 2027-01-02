# WP015.22 — New-Account Deployment Reconciliation

**Date:** 2027-01-01  
**Repository:** `openportalmax1/max-portal1`  
**Branch:** `wp015-13/max-chess-intelligence-recovery`  
**Related PR:** #8 (open, draft, unmerged)  
**Authoritative Cloudflare account:** `3967f13e9c6ce899f4e177c113734a1e`  
**Connected identity:** `openportalmax1@proton.me`

## 1. Decision and scope

The user has confirmed that MAX// uses the new connected Cloudflare account for all current deployment operations and is not using the legacy account. This is the governing deployment direction.

This work package reconciles the repository's declared deployment targets and existing automation against that new account. The legacy account ID found in historical Wrangler configuration is treated as stale configuration that must not be used as a deployment target. It is retained in this audit as provenance only; no legacy-account access is required or requested.

This was a read-only infrastructure and source-configuration audit plus documentation. No Cloudflare resource, repository deployment configuration, secret, binding, database, route, domain or environment was changed. No workflow was dispatched, no deployment or migration was initiated, and no PR was merged.

## 2. Fresh new-account inventory

Cloudflare identity check returned `openportalmax1@proton.me`. Read-only Cloudflare API inventory was performed directly against account `3967f13e9c6ce899f4e177c113734a1e`.

| Resource | Current observed state |
|---|---|
| Worker scripts | 1: `max-portal1` |
| Pages projects | 0 |
| D1 databases | 0 |
| KV namespaces | 0 |
| Durable Object namespaces | 0 |
| Queues | 0 |
| Workflows | 0 |
| R2 | Not inventoried: product is not enabled for this account |
| Custom domains / routes | None discovered for `max-portal1` |
| Public workers.dev endpoint | Disabled for `max-portal1` |

The Worker architecture scan confirmed one deployed version of `max-portal1` at 100%: deployment `b93a590a-55f1-4563-a37e-dc0b30ee86af`, version `55f2c242-74ba-496d-b4ae-9e3c1f0134e7`. It has no discovered resource or service bindings, no schedule, no custom domain or route, and its workers.dev endpoint is disabled. Logs, traces and previews are disabled. The Worker listing reports `last_deployed_from: dash_template`; it is not evidence that the repository's Wrangler pipeline deployed it.

A zero inventory is limited to the queried new account and successfully queried APIs. R2 remains unknown, not zero.

## 3. Repository configuration reconciliation

The candidate branch currently declares:

| Configuration | Declared target | New-account finding |
|---|---|---|
| `wrangler.toml` | Worker `max-portal`; D1 `portal-os1-production4-db`; six Durable Object classes | Worker name and D1/DO targets are not present in new-account inventory; config still contains stale legacy account ID |
| `wrangler.marketplace.toml` | Worker `marketplace`; same D1; service binding to `max-portal`; staging Worker `marketplace-worker-staging2` | Worker, D1 and service target are not established in new-account inventory; config still contains stale legacy account ID |
| `wrangler.project-icv.toml` | Worker `portal-project-icv-executor`; D1 `portal-os1-production1-db` | D1 not present in new-account inventory; config omits explicit account ID and therefore requires an unambiguous new-account deployment context |
| `wrangler.research-source.toml` | Worker `beemax-research-source`; Durable Object `WebDomainReader` | Worker and DO namespace not present in new-account inventory |
| `wrangler.exa-search.toml` | Worker `beemax-exa-search`; Durable Object `ExaSearchQuota` | Worker and DO namespace not present in new-account inventory |

The declared resource IDs and bindings are source intent, not proof that those resources exist in the new account. No legacy ID or D1 ID has been substituted, and no resource has been silently mapped to the currently deployed `max-portal1` Worker.

## 4. Existing automation — actual trigger and release behavior

### Portal / root Worker

`.github/workflows/cloudflare-ci.yml`:
- Triggered on push, pull request and manual dispatch.
- Candidate and PR runs build, test, and run Wrangler dry-run checks.
- The production job only runs for push or manual dispatch on `main`.
- It requires `PORTAL_RELEASE_APPROVED_SHA` to equal the current commit and checks that commit is still the current `main`.
- After checks, it applies remote D1 migrations and deploys the root Worker.
- This pipeline therefore has automatic event triggers, but the production release is gated. It currently expects `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` secrets and a valid account/resource mapping.

### Marketplace

`.github/workflows/ci-marketplace.yml`:
- Verifies on pushes to `main`, PRs to `main`, and manual dispatch.
- Staging Worker deployment is limited to a push on `main`, after verification and the independent staging-infrastructure boundary check.
- Production Marketplace deployment is limited to manual dispatch on `main`, after the independent production-infrastructure boundary check, current-main SHA approval and read-only catalog schema check.
- The workflow uses Wrangler config `wrangler.marketplace.toml`; that config still contains the stale account ID and references resources not present in the new-account inventory.

### Pages and specialist Workers

- `package.json` contains manual deployment scripts for Pages projects `portal-os1` and `max-games`, but the new account currently has zero Pages projects.
- The root Cloudflare workflow builds Portal assets and uploads them as an artifact for the root Worker deployment; it does not create a Pages project.
- The inspected CI workflows do not establish automatic deployment pipelines for the specialist research-source, Exa-search or project-ICV Worker configs.

## 5. Deployment map and readiness

| Application / surface | Source/build | Intended deployment surface | Automation state | New-account readiness |
|---|---|---|---|---|
| Portal-OS1 / root API Worker | `apps/worker/src/index.ts`; Portal assets in `apps/pages/dist` | Worker `max-portal` with D1 and six DO bindings | CI build/test/dry-run automatic; production gated on `main` and approved SHA | BLOCKED: actual account has only unbound `max-portal1`; target/resource mapping absent |
| Portal Pages | `apps/pages` | Pages project `portal-os1` | Manual package script only | BLOCKED: no Pages project |
| MAX Marketplace / MAX-CHESS Worker | `apps/worker/src/marketplace-worker.ts` | Worker `marketplace`, service binding and D1 | CI verify automatic; staging on main push; production manual dispatch plus approval | BLOCKED: target Worker, service and D1 not provisioned/mapped in new account |
| MAX Games / Marketplace Pages | `apps/marketplace` | Pages project `max-games` | Manual package script only | BLOCKED: no Pages project |
| BEEMAX research source | `apps/worker/src/research-source-gateway.ts` | Worker `beemax-research-source` and DO | Dry-run only in root CI | BLOCKED: no Worker or DO in account |
| BEEMAX Exa search | `apps/worker/src/exa-web-gateway.ts` | Worker `beemax-exa-search` and DO | Dry-run only in root CI | BLOCKED: no Worker or DO in account |
| Project ICV executor | `apps/worker/src/project-icv-gateway.ts` | Worker `portal-project-icv-executor` and D1 | Dry-run only in root CI | BLOCKED: no Worker or D1 in account |

## 6. Required reconciliation sequence

1. Treat the new account as the only target and make the new account ID the single controlled source for deployment environments and CI secrets.
2. Define the canonical new-account resource map: Worker names, Pages projects, D1 databases, Durable Object migrations/namespaces, service bindings, domains/routes, secrets, environments and ownership.
3. Reconcile each Wrangler config against that map. Remove stale account references only in a reviewed source change, and do not retain any legacy account as an operational fallback.
4. Provision isolated new-account staging resources only after their names, bindings, data ownership, security boundaries and cost implications are documented and approved.
5. Verify staging deployment and runtime acceptance for each app independently. Do not point Marketplace at Portal's database or service unless the intended shared contract is explicitly approved.
6. Configure GitHub Actions environments/secrets to target the new account, with distinct staging/production approvals and immutable approved-SHA gates.
7. Add automated Pages and specialist Worker deploy jobs only after their target resources and acceptance checks are established.
8. Keep production migration/deployment disabled until the new-account mapping, backup/rollback plan, security gates and application acceptance evidence pass.

## 7. Release disposition

**New-account deployment reconciliation: PARTIAL / BLOCKED ON RESOURCE MAP AND PROVISIONING.**

The account identity is confirmed and the current account inventory is verified. GitHub workflows already provide automatic build/test triggers and gated Worker release paths. However, the currently deployed `max-portal1` is not the repository's configured `max-portal` application deployment, and the required Pages, D1 and Durable Object resources are not present in the new account inventory.

Therefore, do not manually create each deployment as an ad hoc action, and do not run the existing production jobs against the new account until the target resources and config are reconciled. The desired end state is repeatable, application-specific GitHub Actions automation targeting the new Cloudflare account, with MAX VIRTUAL coordinating the deployment lifecycle.

**No production deployment, D1 migration, resource creation, account mutation, secret change, PR merge or live-money operation was performed.**
