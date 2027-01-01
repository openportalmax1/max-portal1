# WP015.25 — Staging Infrastructure Provisioning and Security Gate Status

**Date:** 2027-01-01  
**Repository:** `openportalmax1/max-portal1`  
**PR:** #8 (draft, open, unmerged)  
**Provisioning target:** Connected new Cloudflare account only  
**Authorization:** User explicitly approved creation of isolated staging infrastructure in the new account, with production, domains, existing data and legacy account untouched.

## 1. Provisioning result

Created and independently re-listed three empty D1 databases in the authorized new account:

| Staging database | D1 UUID | Region | Tables |
|---|---|---|---:|
| `max-portal-staging-db` | `6d4cfe66-6dd0-4fbc-a4ae-ae2338602598` | ENAM | 0 |
| `max-marketplace-staging-db` | `6ccc577c-aece-449f-b4b2-825c1dc616fe` | ENAM | 0 |
| `max-project-icv-staging-db` | `6b3450ee-9fd3-431e-b4c3-df1a52a6d600` | ENAM | 0 |

All three creation calls returned Cloudflare success; a subsequent account-level D1 list returned exactly these three databases. They are empty and have no application tables. No schema migrations or data writes were run. Read replication is disabled. No jurisdiction restriction was set.

## 2. Explicitly not performed

- No production resources, databases, migrations, data changes or deployments.
- No DNS zones, records, routes, custom domains or hostnames.
- No Worker scripts created, uploaded or deployed; the existing `max-portal1` dashboard-template Worker was not touched.
- No Durable Object namespaces created. The current account inventory showed none. Durable Object namespaces are established through Worker script deployment/migration, so placeholder deployments were deliberately avoided. Final class ownership, class migrations and per-Worker isolation must be resolved before deploying staging Worker code.
- No KV namespace or Queue created; neither is justified by the approved resource map at this stage.
- No Wrangler configuration, secret, GitHub environment or deployment workflow changed in this provisioning operation.
- No use of the legacy Cloudflare account.

## 3. Current infrastructure state

**Created:** Three isolated staging D1 databases.  
**Not yet configured:** Application bindings and staging Wrangler environments.  
**Not migrated:** All three databases remain empty.  
**Not deployed:** All application Workers remain undeployed in this account.  
**Not tested:** Application-level staging integration and smoke tests cannot run until reviewed configuration and Worker deployments are separately completed.

## 4. Repository and CI state at scan time

PR #8 head before this report: `11611e83e56fb55cb0a2629ae2cbe7f85301c9c3`.

For that exact head:
- PR workflows passed: Workspace typecheck, Catalogue integrity, MAX-CORE checks, Marketplace & MAX-CHESS CI, OpenAPI checks, Runtime demonstration E2E, Cloudflare build/test.
- Dependency Security and SBOM failed (CycloneDX validation failure).
- Push workflows passed: Workspace typecheck, Catalogue integrity and Cloudflare build/test.
- These checks were candidate verification only; no production deploy occurred.

Security remains a release blocker: full-tree npm audit recorded seven vulnerable package entries (1 critical, 4 high, 1 moderate, 1 low); production-only audit recorded one low Hono advisory. The generated SBOM did not validate and was not a usable artifact. No dependency remediation was applied in this work package.

## 5. Next controlled steps

1. Resolve Durable Object class ownership from actual source imports, Wrangler declarations and call graph; eliminate duplicate namespace ownership before staging deploy.
2. Add staging-only D1 bindings using the UUIDs above, without changing production bindings or stale production references.
3. Add staging environment declarations for Portal, Marketplace and Project ICV; keep Research and Exa private and separately isolated.
4. Separate D1 migration approval/execution from Worker deployment; do not run migrations until reviewed and explicitly gated.
5. Repair CycloneDX generation and validate the resulting SBOM against the declared schema; remediate advisories only through reviewed dependency changes.
6. Build reusable staging deployment automation with PR verify-only and explicit staging release controls.
7. Deploy staging application code only under a separately reviewed deployment step; production remains outside this authorization.

## 6. Disposition

**WP015.25 — PARTIAL: STAGING D1 RESOURCES CREATED AND VERIFIED / APP BINDINGS, DO OWNERSHIP, MIGRATIONS, WORKER DEPLOYMENTS AND SECURITY GATE REMAIN OPEN.**

The provisioning scope was limited to the three approved empty staging D1 databases. Production, domains, existing data, the existing Worker and the legacy account remain untouched.
