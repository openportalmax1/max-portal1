# WP015.44 — Protected Staging Access and Deployment Pipeline

**Status:** pipeline implementation committed; exact-head CI pending; staging not deployed.  
**Branch:** `wp015-13/max-chess-intelligence-recovery`  
**Pre-report candidate SHA:** `0fef942f925c334fc427178ea03f541a02d6db8e`  
**PR:** #8 (open, draft, unmerged)

## Verified account Access state

Active Cloudflare account: `3967f13e9c6ce899f4e177c113734a1e`; connected identity: `openportalmax1@proton.me`.

Re-read and verified:
- Access organization `MAX Portal`; auth domain `snowy-heart-8d93.cloudflareaccess.com`.
- 12-hour organization sessions; `deny_unmatched_requests=true`; `strict_service_token_auth=true`; `disable_end_user_app_creation=true`; WARP authentication disabled.
- One-time PIN IdP `MAX Portal One-time PIN`, ID `ccbc18c6-151c-4616-908f-dd95daf777d2`.
- Portal staging Access application ID `b18ac285-72df-458a-bd8a-bbf5e01f20ec`.
- Its single policy `MAX Portal owner access`, ID `e520c0c1-92a4-41fa-9324-6f096d79e8ea`, allows only the connected account owner email, with no exclusions or additional requirements.
- The Access app still has its prior public-hostname destination. It has not yet been changed to a Worker destination or tested against a deployed Worker.
- The only Worker script in the account remains the untouched `max-portal1` dashboard template. No app Workers exist yet.

## Deployment and exposure sequence committed

The unified staging workflow now enforces this order on `main` only:

1. Run complete typecheck/build/test, isolated schema export and local SQLite certification, Marketplace boundary checks, OpenAPI checks, Wrangler dry-runs and E2E.
2. Run the exact-lockfile security/SBOM gate.
3. Verify the new-account Access organization and one-time PIN IdP.
4. Re-list all three D1 targets and compare exact names, UUIDs, bindings and account ID before applying isolated Portal, Marketplace and Project ICV migrations.
5. Deploy Research Source, Exa Search and Project ICV as private specialist Workers.
6. Deploy Portal and Marketplace with `workers_dev=false` and `preview_urls=false`.
7. Only after both Workers exist, run `scripts/provision-staging-access.mjs`:
   - Configure Portal and Marketplace hostname-based Access applications for their exact workers.dev hostnames.
   - Preserve and validate the Portal's exact owner-only policy and one-time PIN IdP.
   - Create the Marketplace hostname Access application and equivalent owner-only policy.
   - Remove stale CI-probe policies/tokens bearing the dedicated MAX// CI probe prefix.
   - Fail closed on unexpected policies or identity changes.
8. Only after hostname-based Access applications and owner-only policies are attached, create temporary Wrangler configs enabling `workers_dev=true` and deploy the two app Workers again. The committed configs remain private and retain `workers_dev=false`; no public workers.dev URL is enabled before Access.
9. Test unauthenticated requests to both staging workers.dev hostnames and require Access to return 302, 401 or 403.

This uses Cloudflare's Worker-level Access destination, which protects all requests to the Worker, including its workers.dev hostname and preview deployments. The deployment pipeline does not use a public bypass or temporary unauthenticated staging route.

## Committed security/configuration changes

- `wrangler.marketplace.staging.toml`: workers.dev and preview URLs disabled; non-routable origin sentinel; isolated Marketplace D1.
- `wrangler.portal.staging.toml`: workers.dev and preview URLs disabled; non-routable allowed-origin sentinels; isolated Portal D1.
- `scripts/marketplace-boundary.py`: requires the private staging manifest and sentinel origin.
- `scripts/provision-staging-access.mjs`: owner-only Worker Access binding for Portal and Marketplace; derives the Marketplace owner identity from the already verified Portal owner policy rather than hardcoding an email.
- `.github/workflows/cloudflare-staging.yml`: ordered private deployment → Access binding → protected workers.dev exposure → deny-path acceptance.
- Both candidate Cloudflare CI and staging preflight syntax-check the Access provisioning script.

## Current CI evidence

At the time of the pre-report inventory, candidate SHA `aa87f6415383edaac43a01e03249dc9e4d4ee02a` had these push runs queued/pending:

| Check | Push run | Last observed |
|---|---:|---|
| Catalogue integrity | 53201598721 | queued |
| Workspace typecheck | 53201598715 | queued |
| MAX-CORE | 53201598707 | queued |
| Runtime demonstration E2E | 53201598694 | queued |
| Marketplace & MAX-CHESS | 53201598680 | queued |
| OpenAPI | 53201598673 | queued |
| Dependency Security/SBOM | 53201598662 | pending |
| Cloudflare build/test | 53201598661 | queued |

No exact-head pass/fail is claimed. A previous broad root test run failed (84 tests across 18 files); its fixture and boundary corrections remain unverified until a subsequent exact-head Cloudflare build/test succeeds.

## Current gates

- **Staging: NO-GO.** The new Access organization, IdP and owner policy are verified, and the pipeline is implemented, but no staging D1 migration or Worker deployment has occurred. Worker-specific Access binding and its deny-path test remain pending actual Worker deployment.
- **Production: NO-GO.** Production D1 lineage and release approval remain separate gates.
- **MAX-CHESS R1: NO-GO.** Runtime, security, accessibility, physical-device, proprietary-engine provenance and controlled-tester gates remain incomplete.
- **Payments: NOT ACTIVE.** Receiving wallet, payment verification, treasury reconciliation, receipts, refunds and disputes are not verified.
- No remote D1 writes, staging/production deployments, DNS changes, payment activation or live-money operations have occurred.

## Next work package

**Next WP:** WP015.45 — Exact-Head CI Closure and Staging Deployment Readiness.  
**Objective:** Verify the Access pipeline and all code changes at an exact passing candidate head, then run the ordered isolated staging deployment under the protected gates.  
**Immediate deliverable:** Green exact-head evidence followed by isolated staging migrations, private specialist/app deployments, Worker-level Access bindings and verified deny-path acceptance.
