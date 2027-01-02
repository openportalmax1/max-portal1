# WP015.17 — Cloudflare Account and Resource Ownership Reconciliation

**Date:** 2027-01-01  
**Repository:** `openportalmax1/max-portal1`  
**PR:** #8 (open, draft, unmerged)  
**Current PR head at inspection:** `c28cd0cf1e6d7d6cbbcf19be267242c7645bef2e`

## 1. Executive decision

**Ownership is not reconciled. Preserve the existing account IDs and all resource bindings. Do not repoint, migrate, create, delete, or deploy resources.**

The connected Cloudflare identity is authenticated to account `3967f13e9c6ce899f4e177c113734a1e`. The legacy account referenced by both Wrangler configurations, `99960cd7f2ea8da54f2a37fa3d8beda3`, is not accessible to this connection. A read-only API request against the legacy account returned HTTP 403 / Cloudflare error 10000 (Authentication error), with an explicit message that the account is not one of this session's accounts.

This is an access boundary, not proof that the legacy account or its resources no longer exist.

## 2. Authenticated account inventory

Read-only inventory of account `3967f13e9c6ce899f4e177c113734a1e`:

| Resource | Observed result |
|---|---|
| Worker scripts | 1 total |
| Matching Portal Worker | `max-portal1` |
| D1 databases | 0 total |
| Marketplace Worker | Not present in the returned Worker script inventory |
| Legacy account resources | Not inspectable with this connection |

This account inventory is evidence about the connected account only. It cannot be used to infer the state of the legacy account.

## 3. Repository-declared resource map

The following values were read from the current PR branch. They are configuration declarations, not proof that the resources exist or are deployed in the connected account.

### 3.1 Portal Worker — `wrangler.toml`

- Worker name: `max-portal`
- Entrypoint: `apps/worker/src/index.ts`
- Declared account: `99960cd7f2ea8da54f2a37fa3d8beda3`
- Pages assets directory: `./apps/pages/dist`
- D1 binding: `DB`
- D1 name: `portal-os1-production4-db`
- D1 ID: `0d802639-b961-46b1-980a-e08e726a3c81`
- Durable Object bindings:
  - `MICROKERNEL_ACTOR` → `MicrokernelProcessActor`
  - `FACTORY_ACTOR` → `ProductFactoryActor`
  - `INSTANT_SPACE` → `InstantSpaceDurableObject`
  - `EXA_SEARCH_QUOTA` → `ExaSearchQuota`
  - `WEB_DOMAIN_READER` → `WebDomainReader`
  - `RESEARCH_READER_QUOTA` → `ResearchReaderQuota`
- SQLite-backed Durable Object exports are declared for the six classes above.
- Cron triggers are currently empty.

### 3.2 Marketplace Worker — `wrangler.marketplace.toml`

- Worker name: `marketplace`
- Entrypoint: `apps/worker/src/marketplace-worker.ts`
- Declared account: `99960cd7f2ea8da54f2a37fa3d8beda3`
- Pages assets directory: `./apps/marketplace/dist`
- Service binding: `SPORTS_API` → service `max-portal`
- D1 binding: `DB`
- D1 name and ID: same Portal D1 database above.
- Cron triggers are currently empty.
- Staging environment declares `marketplace-worker-staging2`; comments explicitly say there is no inherited Portal service or shared-schema database and staging should remain closed until an independently approved Marketplace D1 and hosted schema exist.

## 4. Ownership and deployment conclusions

1. The connected account contains a Worker named `max-portal1`; repository Portal config names `max-portal`. These are not proven to be the same deployed Worker.
2. The connected account has no D1 databases in its returned inventory. The configured D1 ID is therefore not verified in this account.
3. The legacy account cannot be inventoried. Its Worker, D1 database, Durable Object namespaces, routes, custom domains, secrets, service bindings, environments and deployment history remain unknown.
4. Marketplace's `SPORTS_API` service binding references `max-portal`; the actual service target and account/namespace ownership remain unverified.
5. No complete resource-level map exists for Durable Object namespaces, D1 migrations, Worker routes, custom domains, secrets, queues, workflows or environment-specific bindings.
6. A connected account ID is not sufficient authority to transfer resources or rewrite configuration.

## 5. Safe next actions

### Required from the account owner / authorized Cloudflare administrator

Provide one of:
- access to the legacy account through an explicitly authorized Cloudflare connection; or
- a verified Cloudflare export/inventory from the administrator of account `99960cd7f2ea8da54f2a37fa3d8beda3`.

The inventory must identify account ownership and, at minimum:
- Worker scripts and versions for `max-portal` and `marketplace`;
- D1 database `portal-os1-production4-db`, UUID, region, tables, migration state and backups;
- Durable Object namespaces and class migrations;
- Worker service bindings and target Worker names;
- routes, custom domains, Pages projects and environments;
- queues, workflows, KV, R2 (if any), secrets/bindings and environment variables;
- deployment history and current production/staging routing.

Then reconcile the inventory against the repository's Wrangler configurations and the connected account's resources. Any account change, resource creation, migration, binding update, route change or deployment requires a separate explicit approval.

### Actions not taken

- No Wrangler account ID changed.
- No D1 ID or binding changed.
- No Durable Object namespace or migration changed.
- No Worker, service binding, route, domain, secret or environment changed.
- No resource was created, migrated, deleted or deployed.
- No GitHub PR merge was performed.

## 6. Release disposition

**WP015.17 result: BLOCKED — authoritative Cloudflare ownership and resource mapping unavailable.**

The earlier exact-SHA Cloudflare build remains valid evidence that Portal Pages and Marketplace bundles built. Its preview step failed with authentication error 10000. The connected account's Worker/D1 inventory does not resolve the intended target and reinforces that changing the account ID alone is unsafe.

MAX-CHESS R1 remains **NO-GO**. GitHub Actions execution, dependency vulnerability triage, MAX-CHESS test suites, browser runtime, native WebGL2, accessibility, security and controlled-tester gates remain open or unverified.

No production deployment, database migration, merge, production identity activation, payment or live-money operation was authorized or performed.
