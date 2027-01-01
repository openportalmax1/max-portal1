# WP015.44 — Access Provisioning Reconciliation and Exact-Head CI

**Status:** access configuration rechecked; provisioning-script correction committed; exact-head CI pending. Staging remains NO-GO.  
**Candidate branch:** `wp015-13/max-chess-intelligence-recovery`  
**Candidate SHA:** `93b90d51bc848389bdf9e61a4b19acc84adb5548`  
**PR:** #8 — open, draft, unmerged.

## Cloudflare Zero Trust state

Account: `3967f13e9c6ce899f4e177c113734a1e`.

Verified by fresh API reads:
- Organization `MAX Portal`, auth domain `snowy-heart-8d93.cloudflareaccess.com`.
- `deny_unmatched_requests=true`, `strict_service_token_auth=true`, `disable_end_user_app_creation=true`, 12-hour session, WARP auth disabled.
- One-time PIN identity provider ID `ccbc18c6-151c-4616-908f-dd95daf777d2`.
- Portal Access app `b18ac285-72df-458a-bd8a-bbf5e01f20ec`; owner-only allow policy `e520c0c1-92a4-41fa-9324-6f096d79e8ea`.
- Marketplace Access app `bcf4385c-8957-4bdf-83b5-a7abc099fb3b`; owner-only allow policy `cdffb4ac-54bd-401a-b3f0-930f437b067c`.
- Both applications currently use public-host destinations on the intended workers.dev hostnames, with the one-time PIN IdP and an allow policy limited to `openportalmax1@proton.me`. This is the intended Cloudflare Access front-door model for the temporary workers.dev hostnames; it is not yet a verified Worker-level runtime boundary because the target app Workers have not been deployed.
- Access API inventory shows only the untouched `max-portal1` dashboard-template Worker in the account. No actual Portal or Marketplace staging Worker scripts are deployed.
- No zones exist in the account.

## Provisioning automation correction

The unified staging workflow already sequences:
1. Local build, tests, schema exporters and migration acceptance.
2. Exact-lockfile dependency/security/SBOM checks.
3. Access organization and identity-provider preflight.
4. Isolated staging migrations.
5. Private specialist deployment.
6. Portal and Marketplace deployment.
7. Owner-only Access app/policy reconciliation.
8. Temporary workers.dev exposure only after Access binding.
9. Unauthenticated deny-path acceptance.

The reusable Access reconciliation script had a runtime comparison using an undefined `owner` identifier during its post-write policy readback. This would have thrown a ReferenceError despite the policy being correctly created. Fixed in `93b90d51` to compare the persisted policy email with the resolved `ownerEmail`. The exact-head Cloudflare build/test workflow includes `node --check scripts/provision-staging-access.mjs`; full runtime verification remains pending.

The script also removes only its own stale CI probe policies/service tokens (names prefixed `MAX// CI staging probe `) before reconciling the two owner-only app policies. It rejects duplicate or unexpected app policies and verifies the sole persisted allow rule.

## Isolated staging databases

Fresh Cloudflare inventory confirms all three staging D1 databases remain empty (zero tables):
- Portal: `max-portal-staging-db`, `6d4cfe66-6dd0-4fbc-a4ae-ae2338602598`.
- Marketplace: `max-marketplace-staging-db`, `6ccc577c-aece-449f-b4b2-825c1dc616fe`.
- Project ICV: `max-project-icv-staging-db`, `6b3450ee-9fd3-431e-b4c3-df1a52a6d600`.

No remote migrations, Worker deployments, secrets, DNS changes, payment activation or production operations occurred.

## Exact-head CI

Current SHA `93b90d51bc848389bdf9e61a4b19acc84adb5548`. Every listed job was queued at the latest poll; no pass/fail is claimed.

| Workflow | Push run | PR run | Status |
|---|---:|---:|---|
| Runtime demonstration E2E | 53201957867 | 53201963096 | QUEUED |
| OpenAPI | 53201957903 | 53201963038 | QUEUED |
| Marketplace & MAX-CHESS | 53201957841 | 53201963065 | QUEUED |
| MAX-CORE | 53201957743 | 53201963002 | QUEUED |
| Dependency Security/SBOM | 53201957831 | 53201963010 | QUEUED |
| Workspace typecheck | 53201957723 | 53201963013 | QUEUED |
| Catalogue integrity | 53201957848 | 53201963093 | QUEUED |
| Cloudflare build/test | 53201957832 | 53201963075 | QUEUED |

Previous SHA `aa87f641` had some jobs cancelled after later commits superseded it; those cancellations are not failures of the current candidate. Historical root test-suite failure (84 tests across 18 files) remains unresolved until the current Cloudflare build/test job succeeds.

## Release decision

- **Staging: NO-GO.** Exact-head CI has not completed; the real staging Workers are not deployed; Access has not been tested against the deployed applications; D1 migrations have not been applied.
- **Production: NO-GO.** Production database lineage, approval and acceptance remain gated.
- **MAX-CHESS R1: NO-GO.** Runtime, security, accessibility, physical-device, engine provenance and controlled tester gates remain incomplete.
- **Payments: NOT ACTIVE.** No receiving wallet or complete payment/reconciliation/refund system has been verified.

## Next WP

**Next WP:** WP015.45 — Exact-Head CI Resolution and Staging Deployment Gate.  
**Objective:** Obtain passing exact-head evidence, then execute the protected unified staging pipeline only after all schema, Access and release checks pass.  
**Immediate deliverable:** CI evidence, three isolated migrated D1 schemas, deployed Portal/Marketplace/specialists behind verified owner-only Access, and an explicit staging acceptance decision.
