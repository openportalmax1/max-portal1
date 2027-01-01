# WP015.41 — Candidate CI Queue and Cloudflare Access Onboarding Recheck

**Snapshot:** 2027-01-01  
**Candidate branch:** `wp015-13/max-chess-intelligence-recovery`  
**Candidate SHA:** `0b17cb7beed79ec21e84fbbb696cfda33afe584c`  
**PR:** #8 — open, draft, unmerged  
**Cloudflare account:** `3967f13e9c6ce899f4e177c113734a1e`

## Decision

- **Candidate CI:** PENDING — all eight exact-push workflows are queued; no pass/fail conclusion is available for this SHA.
- **Staging:** NO-GO — Cloudflare Access remains disabled in the target account; the fail-closed staging workflow cannot pass its authentication preflight.
- **Production:** NO-GO — no production D1 target or certified independent Marketplace production lineage.
- **MAX-CHESS R1:** NO-GO — qualification gates remain incomplete.

## Exact candidate-push CI

The following runs are attached to exact candidate SHA `0b17cb7beed79ec21e84fbbb696cfda33afe584c`. Each job was polled after creation and remained queued.

| Workflow | Run ID | Last observed status |
|---|---:|---|
| Catalogue integrity | `53199276546` | QUEUED |
| Cloudflare build, test and deploy | `53199276521` | QUEUED |
| Workspace typecheck | `53199276513` | QUEUED |
| OpenAPI checks | `53199276511` | QUEUED |
| Dependency Security and SBOM | `53199276495` | QUEUED |
| Marketplace & MAX-CHESS CI | `53199276486` | QUEUED |
| Runtime demonstration E2E | `53199276479` | QUEUED |
| MAX-CORE checks | `53199276471` | QUEUED |

These are pending results, not failures or passes. Earlier successful runs on prior SHAs remain historical evidence only. The most recent code change at this SHA removes the Portal D1 binding from a Marketplace service fixture so the test exercises the Marketplace-owned database boundary.

A superseded exact-push Marketplace workflow was cancelled when later commits arrived. Its production deployment job was also cancelled; no production deployment occurred.

## Cloudflare account inventory

Read-only API inventory against account `3967f13e9c6ce899f4e177c113734a1e` reconfirmed:

- Three staging D1 databases exist and each reports `num_tables: 0`:
  - Portal `max-portal-staging-db` — `6d4cfe66-6dd0-4fbc-a4ae-ae2338602598`
  - Marketplace `max-marketplace-staging-db` — `6ccc577c-aece-449f-b4b2-825c1dc616fe`
  - Project ICV `max-project-icv-staging-db` — `6b3450ee-9fd3-431e-b4c3-df1a52a6d600`
- Only the pre-existing dashboard-template Worker `max-portal1` exists.
- No Durable Object namespaces, Pages projects or zones exist.
- No application migrations, Worker deployments, DNS records, custom domains or production resources are present.

## Zero Trust blocker — confirmed again

Read-only calls to all three account Access endpoints returned HTTP 403 with `access.api.error.not_enabled` and the Cloudflare instruction to enable Access from the dashboard:

- `/accounts/{account_id}/access/apps`
- `/accounts/{account_id}/access/policies`
- `/accounts/{account_id}/access/identity_providers`

This is an account-onboarding prerequisite that cannot be completed through the current Access API while Access is disabled. The account owner must enable Cloudflare Access from the dashboard, complete organization/team setup, and then the protected workflow can create/verify the narrowly scoped self-hosted application, owner-email Allow policy, and reusable Service Auth policy/token.

No public bypass, broad allow rule, or unauthenticated Portal exposure was introduced.

## Work completed during this continuation

- Re-polled current exact-push CI at the latest candidate SHA.
- Inspected recent fixture changes; the latest change removes a Portal D1 binding from a Marketplace test fixture.
- Re-verified the three isolated staging D1 databases, Worker inventory, DO namespaces, Pages projects and zone inventory.
- Re-tested Access apps, policies and identity-provider endpoints; all remain disabled.
- Confirmed the superseded Marketplace workflow and its production deploy job were cancelled, not deployed.

## Not performed

No remote D1 migrations, staging or production Worker deployments, secrets writes, DNS/domain changes, Access bypass, payment activation, USDC settlement, or live-money operation. No MAX-CHESS tester release.

## Next work package

**WP015.42 — Exact-Head CI Completion and Zero-Trust Enablement.**

**Objective:** Obtain final exact-head CI results and complete account-owner Access onboarding before any staging migration or deployment.

**Immediate deliverable:** Green exact-head CI ledger plus verified Access app/policy/service-token configuration and a protected staging acceptance decision.
