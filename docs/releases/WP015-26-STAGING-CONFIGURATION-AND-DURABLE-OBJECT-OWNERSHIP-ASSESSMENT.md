# WP015.26 — Staging Configuration and Durable Object Ownership Assessment

**Date:** 2027-01-01  
**Account:** Connected new Cloudflare account only  
**Base evidence:** WP015.25; branch `wp015-13/max-chess-intelligence-recovery`  
**Disposition:** SOURCE/CONFIGURATION AUDIT COMPLETE; BINDING AND WORKER DEPLOYMENT CHANGES HELD FOR SAFE OWNERSHIP RECONCILIATION.

## 1. Staging D1 resources

The three approved staging D1 databases exist and were independently listed after creation:

- Portal: `max-portal-staging-db` — `6d4cfe66-6dd0-4fbc-a4ae-ae2338602598`
- Marketplace: `max-marketplace-staging-db` — `6ccc577c-aece-449f-b4b2-825c1dc616fe`
- Project ICV: `max-project-icv-staging-db` — `6b3450ee-9fd3-431e-b4c3-df1a52a6d600`

Each is empty (zero tables). Do not apply migrations until schema ownership, compatibility and rollback are reviewed.

## 2. Durable Object class source ownership

Source and Wrangler declarations show six exported classes in the Portal Worker entrypoint:

| Class | Source/export | Runtime use / evidence | Proposed canonical staging owner |
|---|---|---|---|
| `MicrokernelProcessActor` | `apps/worker/src/kernel.js` export from `index.ts` | Portal kernel actor binding | Portal |
| `ProductFactoryActor` | `apps/worker/src/factory.js` export from `index.ts` | Portal product/workflow orchestration and resource allocation | Portal |
| `InstantSpaceDurableObject` | `apps/worker/src/InstantSpaceDurableObject.js` export from `index.ts` | Portal spatial WebSocket binding; Marketplace entrypoint also re-exports class | Portal, subject to Marketplace call-graph confirmation |
| `ResearchReaderQuota` | `apps/worker/src/research-reader-quota.js` export from `index.ts` | Embedded curated research source quota; Portal env exposes binding | Portal |
| `WebDomainReader` | `apps/worker/src/bemax/web/domain-reader.js` | Portal embedded research path and standalone Research Source service both use/export it | Research Source service should own; Portal embedded mode requires explicit removal or service binding before splitting |
| `ExaSearchQuota` | `apps/worker/src/exa-web-gateway.js` | Exa standalone service owns its quota; Portal exports/references class too | Exa Search service should own; Portal embedded Exa mode requires explicit removal or service binding before splitting |

Marketplace currently re-exports `InstantSpaceDurableObject`, `MicrokernelProcessActor`, `ProductFactoryActor`, `ExaSearchQuota`, `WebDomainReader` and `ResearchReaderQuota`. Its Wrangler staging environment repeats exports for all six classes, while it has no corresponding DO bindings. The comments describe preservation of namespaces, but the source/config combination is not a safe basis for assuming a single owner or shared namespace. Do not deploy this declaration unchanged.

Standalone specialist configs independently declare:
- Research Source: `WebDomainReader`, migration tag `v1`.
- Exa Search: `ExaSearchQuota`, migration tag `v1`.

Portal root config instead uses legacy `[exports.*]` syntax and declares six DO bindings without a visible migration history in that file. The ownership/migration model is therefore inconsistent across app configs. A staging deploy must not introduce new namespaces or migrations until this is reconciled.

## 3. Recommended target ownership (proposal, not applied)

1. **Portal Worker:** own `MicrokernelProcessActor`, `ProductFactoryActor`, `InstantSpaceDurableObject`, `ResearchReaderQuota`.
2. **Research Source Worker:** own `WebDomainReader` with one explicit SQLite migration lineage.
3. **Exa Search Worker:** own `ExaSearchQuota` with one explicit SQLite migration lineage.
4. **Marketplace Worker:** no DO class ownership or migrations. Remove redundant class exports only after confirming Marketplace runtime does not use those namespaces; preserve Marketplace-specific features through explicit service bindings if required.

Important: Portal currently imports embedded Research and Exa modules, exports the specialist classes and has Env bindings for both. The proposed separation is not complete until those embedded code paths are disabled/removed or routed to private service bindings and tests demonstrate no missing runtime dependencies. Do not simply delete exports.

## 4. D1 isolation and stale production configuration

Current root Wrangler config still contains a legacy account ID, hardcoded account ID in `[vars]`, and a production D1 UUID. Marketplace still points to the same old production D1. Project ICV points to a different old production D1. These production declarations must not be overwritten with staging IDs.

Staging configs must be explicit and isolated:
- Portal staging binds only Portal staging DB.
- Marketplace staging binds only Marketplace staging DB; no Portal service binding or shared D1.
- Project ICV staging binds only Project ICV staging DB.
- Research and Exa remain private services with no public routes or custom domains.

The Project ICV gateway source currently uses the shared Worker Env DB for project orchestration. A dedicated Project ICV staging DB is safe to bind only if the required schema migrations are explicitly assigned and tested for that service. Reusing the entire Portal migration directory without schema review would create unverified schema coupling.

## 5. Deployment automation findings

The existing Portal workflow:
- verifies/builds/tests/dry-runs candidate code;
- has a production job guarded by main branch and approved SHA;
- currently couples remote D1 migrations and Worker deployment in one step.

The Marketplace workflow:
- stages Marketplace only on push to main;
- deploys `wrangler.marketplace.toml --env staging`;
- references a hardcoded workers.dev URL and a staging environment config with no staging DB binding;
- production is manual-dispatch and SHA-gated.

The existing workflow architecture does not yet provide one reusable five-app deployment manifest or PR-only verify / controlled staging promotion for all five applications. Do not enable the Marketplace staging deploy until its config is isolated to the newly created Marketplace DB and its smoke-test hostname is deliberately approved. The user authorization did not approve creating domains or custom hostnames; workers.dev exposure must be reviewed and explicitly controlled before public deployment.

## 6. Changes deliberately not made

- No Wrangler config changed.
- No DO migration added or executed.
- No Worker script created, uploaded or deployed.
- No service binding, secret, vars, route, hostname or domain created.
- No schema migration or D1 write.
- No production/legacy account resource touched.

Reason: current DO class ownership overlaps across Portal, Marketplace, Research Source and Exa Search, and the standalone service split conflicts with Portal's embedded fallback paths. Blind config edits or placeholder deployments could create incompatible namespace migrations or expose private services.

## 7. Next execution plan

1. Trace all runtime calls to the six DO classes and identify whether Marketplace truly calls Portal-owned actors.
2. Decide canonical specialist separation for Research and Exa; migrate Portal embedded fallback to private service bindings or retain ownership in Portal, not both.
3. Define per-Worker staging migrations and schema compatibility. In particular, Project ICV schema ownership must be explicit.
4. Add explicit `env.staging` blocks using the three created staging D1 UUIDs; preserve all production IDs in top-level production configuration and remove stale account ID literals only in reviewed code/config changes.
5. Implement reusable five-app CI/CD manifest; PRs verify only, staging promotion gated, production promotion separately approved, migrations separate from code deploy.
6. Run local dry-run and exact-head CI; only then consider staging Worker deployment under the existing user authorization.

**WP015.26 — AUDIT COMPLETE / CONFIGURATION CHANGE HELD FOR SAFE DO AND SCHEMA OWNERSHIP RECONCILIATION.**
