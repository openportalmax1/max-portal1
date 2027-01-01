# WP015.43 — Exact-Head Security and Zero-Trust Onboarding

**Status:** configuration changes committed; exact-head CI pending; staging remains NO-GO.  
**Candidate branch:** `wp015-13/max-chess-intelligence-recovery`  
**Candidate SHA:** `55c35d993ab9781df6f977df587cf31678102a8d`  
**PR:** #8 (open, draft, unmerged)

## Verified Cloudflare account and Access state

- Active connected Cloudflare identity: `openportalmax1@proton.me`.
- Account ID: `3967f13e9c6ce899f4e177c113734a1e`.
- Access organization created and re-read successfully:
  - Team auth domain: `snowy-heart-8d93.cloudflareaccess.com`.
  - Organization name: `MAX Portal`.
  - Session duration: 12 hours.
  - `deny_unmatched_requests=true`.
  - `disable_end_user_app_creation=true`.
  - `strict_service_token_auth=true`.
  - WARP authentication disabled.
- One-time PIN identity provider created and verified:
  - ID: `ccbc18c6-151c-4616-908f-dd95daf777d2`.
  - Name: `MAX Portal One-time PIN`.
- Portal staging Access application updated:
  - ID: `b18ac285-72df-458a-bd8a-bbf5e01f20ec`.
  - One-time PIN is the only allowed identity provider.
  - 12-hour session; WARP and app-launcher visibility disabled.
  - Allow policy ID: `e520c0c1-92a4-41fa-9324-6f096d79e8ea`, restricted to the connected account owner email.
- Access application and policy are configuration only. They have not been exercised against a deployed staging Worker. The app's current destination remains the named Portal staging hostname; the only deployed Worker script observed in the account is the untouched `max-portal1` dashboard template.

## Staging exposure closure

The staging Marketplace Wrangler manifest previously enabled `workers_dev` and advertised a public workers.dev origin despite no Access application attached to the actual Marketplace Worker. This was an exposure mismatch.

Committed corrections:
- `wrangler.marketplace.staging.toml`: `workers_dev=false`, `preview_urls=false`; origin and CORS allowlist set to the non-routable sentinel `https://marketplace-staging.invalid`.
- `wrangler.portal.staging.toml`: allowed origins set to non-routable `.invalid` sentinels until the protected hostname is verified.
- `scripts/marketplace-boundary.py`: staging gate now requires `workers_dev=false` and the sentinel origin. It will fail if the public workers.dev exposure is reintroduced.

The attempted pre-creation of an Access app using a Worker destination for `marketplace-staging` was rejected because that Worker does not yet exist. No placeholder Worker was created. After the actual staging Worker is deployed, bind its real Worker destination to a dedicated Access app and verify the login/deny path before enabling any customer traffic.

## Infrastructure recheck

The following three D1 databases were re-listed in the active account and their names/UUIDs match the previously provisioned isolated staging targets:
- `max-portal-staging-db`: `6d4cfe66-6dd0-4fbc-a4ae-ae2338602598`.
- `max-marketplace-staging-db`: `6ccc577c-aece-449f-b4b2-825c1dc616fe`.
- `max-project-icv-staging-db`: `6b3450ee-9fd3-431e-b4c3-df1a52a6d600`.

No zones are present in the new account. No staging Worker scripts or custom hostnames are deployed. No remote D1 migrations, DNS mutations, production deployments, payment activation or live-money operations occurred.

## Exact-head CI

At the time of this report, the following runs were queued for candidate SHA `55c35d993ab9781df6f977df587cf31678102a8d`:

| Workflow | Push run | PR run | Last observed |
|---|---:|---:|---|
| Marketplace & MAX-CHESS CI | 53200699482 | 53200706717 | queued |
| MAX-CORE | 53200699057 | 53200706708 | queued |
| Runtime demonstration E2E | 53200698992 | 53200706707 | queued |
| Catalogue integrity | 53200699137 | 53200706705 | queued |
| Workspace typecheck | 53200699095 | 53200706704 | queued |
| OpenAPI | 53200699025 | 53200706668 | queued |
| Cloudflare build/test | 53200699047 | 53200706618 | queued |
| Dependency Security/SBOM | 53200699000 | 53200706617 | queued |

No exact-head pass or fail is claimed. Earlier broad-suite failures remain historical failures until the current candidate's full test run succeeds.

## Release gates

- **Staging: NO-GO.** Access organization and identity policy are configured, but the Access application has not been validated against a deployed Worker. No staging migrations or deployments have occurred. No routable owned zone exists in the account.
- **Production: NO-GO.** Production D1 lineage and release approval remain independently gated.
- **MAX-CHESS R1: NO-GO.** Runtime, security, accessibility, physical-device, proprietary-engine provenance and controlled-tester gates remain incomplete.
- **Payments: NOT ACTIVE.** No receiving wallet, payment verification, treasury reconciliation, receipts or refund/dispute system has been verified.

## Next work package

**Next WP:** WP015.44 — Exact-Head CI Closure and Protected Worker Access Binding.  
**Objective:** Resolve current candidate CI outcomes and attach verified Access controls to the actual staging Worker destinations without creating a public unauthenticated path.  
**Immediate deliverable:** Passing exact-head evidence, real Worker-specific Access applications with tested owner-only login/deny behavior, and a reviewed staging deployment gate.
