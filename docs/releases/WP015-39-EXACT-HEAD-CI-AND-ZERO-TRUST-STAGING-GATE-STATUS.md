# WP015.39 — Exact-Head CI and Zero-Trust Staging Gate Status

**Snapshot date:** 2027-01-01  
**Candidate branch:** `wp015-13/max-chess-intelligence-recovery`  
**Candidate SHA at snapshot:** `7f7f58208229008911f052ecaeec3049f42eba21`  
**PR:** [#8](https://github.com/openportalmax1/max-portal1/pull/8) — open, draft, unmerged  
**Cloudflare account:** `3967f13e9c6ce899f4e177c113734a1e`

## Executive decision

**Staging: NO-GO. Production: NO-GO. MAX-CHESS R1: NO-GO.**

The candidate has meaningful CI progress, including successful Marketplace/MAX-CHESS and catalogue validation on the current PR candidate. The full exact-push CI set is not yet green: workspace typecheck, OpenAPI, MAX-CORE and other exact-push jobs were still running or queued at the last poll. The security/SBOM exact-push gate has passed.

The staging release pipeline is correctly restricted to `main` and is fail-closed on Cloudflare Access preflight. Cloudflare Access is not enabled for the new account; its Access API returns `403 access.api.error.not_enabled`. Therefore the preflight cannot succeed and no remote migration or deployment can proceed. This is an external account-onboarding prerequisite, not a reason to bypass the gate.

## Exact-head CI ledger

All rows below refer to candidate SHA `7f7f58208229008911f052ecaeec3049f42eba21`.

### Exact candidate-push runs

| Check | Run ID | Snapshot status | Evidence |
|---|---:|---|---|
| Dependency Security and SBOM | `53197737039` | **PASS** | Exact lockfile install; full and production audits; CycloneDX 1.6 generation and independent validation; zero critical/high gate; artifact uploaded. |
| MAX-CORE | `53197736922` | **PASS** | Typecheck, build, package tests and Worker MAX-CORE storage tests completed successfully. |
| Marketplace & MAX-CHESS | `53197736962` | QUEUED | No result at last poll. |
| Catalogue integrity | `53197736987` | QUEUED | No result at last poll. |
| OpenAPI checks | `53197736976` | IN PROGRESS | OpenAPI lint started; remaining rules/runtime/integration tests not yet reported. |
| Workspace typecheck | `53197736956` | IN PROGRESS | Dependency install in progress; typecheck not yet reported. |
| Runtime demonstration E2E | `53197736953` | QUEUED | No result at last poll. |
| Cloudflare build/test | `53197737030` | QUEUED | No result at last poll. |

### PR integration-ref runs

| Check | Run ID | Snapshot status |
|---|---:|---|
| Marketplace & MAX-CHESS | `53197741947` | **PASS** |
| Catalogue integrity | `53197741940` | **PASS** |
| Dependency Security and SBOM | `53197741978` | QUEUED |
| MAX-CORE | `53197741988` | QUEUED |
| Cloudflare build/test | `53197741983` | QUEUED |
| OpenAPI | `53197741939` | IN PROGRESS |
| Runtime E2E | `53197741938` | QUEUED |
| Workspace typecheck | `53197742019` | IN PROGRESS |

PR integration runs and exact candidate-push runs are separate evidence classes. The PR checks use GitHub's pull-request integration ref; the push runs use the exact candidate commit. Do not conflate either with staging acceptance.

## Staging release workflow inspection

The current `.github/workflows/cloudflare-staging.yml` was inspected at the candidate SHA.

- Automatic push trigger is restricted to `main`.
- `workflow_dispatch` is also declared, but all deployment/migration jobs have an explicit `github.ref == 'refs/heads/main'` condition. Dispatching from the feature branch cannot run the staging mutations.
- Verification and exact-lockfile security/SBOM gates precede Access preflight.
- Access preflight requires the exact new Cloudflare account, a self-hosted Access app on `max-portal-staging.openportalmax1.workers.dev`, one exact-owner-email Allow policy, one reusable Service Auth policy bound to the CI service token, and exactly those two policies attached to the app.
- Remote staging D1 migrations depend on successful Access preflight.
- Specialist and app Worker deployment jobs depend on successful migrations.
- Portal workers.dev exposure is enabled only through a temporary generated config after Access preflight; the committed Portal staging config remains private by default.
- Migrations are separated from Worker deployment.
- Production release workflows are separate and have their own explicit target/SHA gates.

## External Zero Trust onboarding blocker

Read-only Cloudflare API checks against account `3967f13e9c6ce899f4e177c113734a1e` returned:

- Access applications endpoint: `403 access.api.error.not_enabled`
- Access policies endpoint: `403 access.api.error.not_enabled`
- Access identity-provider endpoint: `403 access.api.error.not_enabled`

The new Cloudflare account has no verified Access organization/app/policies, zones or custom domains. The account owner must complete Cloudflare Zero Trust onboarding in the Cloudflare dashboard (organization/team setup and applicable plan selection) before Access APIs can create the required application, policies and service token. No API workaround or public bypass is permitted.

After onboarding, configure the GitHub `staging` environment with:
- `CLOUDFLARE_API_TOKEN` (least-privilege Access application/policy read permission plus required staging deploy permissions in the relevant environment)
- `CLOUDFLARE_ACCOUNT_ID` = `3967f13e9c6ce899f4e177c113734a1e`
- `PORTAL_STAGING_ACCESS_APP_ID`
- `PORTAL_STAGING_ACCESS_OWNER_POLICY_ID`
- `PORTAL_STAGING_ACCESS_OWNER_EMAIL`
- `PORTAL_STAGING_ACCESS_SERVICE_POLICY_ID`
- `PORTAL_STAGING_ACCESS_SERVICE_TOKEN_ID`
- `PORTAL_STAGING_ACCESS_CLIENT_ID` and `PORTAL_STAGING_ACCESS_CLIENT_SECRET` (GitHub secrets; never commit or print them)

Create the self-hosted application and reusable policies to match the workflow's exact assertions. Do not attach broad allow policies, public bypasses, or additional policies.

## Cloudflare staging inventory — last verified read-only snapshot

- Portal D1: `max-portal-staging-db` / `6d4cfe66-6dd0-4fbc-a4ae-ae2338602598`
- Marketplace D1: `max-marketplace-staging-db` / `6ccc577c-aece-449f-b4b2-825c1dc616fe`
- Project ICV D1: `max-project-icv-staging-db` / `6b3450ee-9fd3-431e-b4c3-df1a52a6d600`
- All three databases remain empty except Cloudflare's internal `_cf_KV` table.
- Only the pre-existing dashboard-template Worker is present.
- No specialist Workers, application Workers, DO namespaces, Pages projects, zones, application secrets, migrations or deployed application data are present.

## Explicitly not performed

- No remote/staging/production D1 migrations.
- No Worker/Pages deployments.
- No Access bypass or unauthenticated public Portal exposure.
- No DNS/custom-domain changes.
- No production D1 creation or production deployment.
- No payment/USDC activation, settlement or live-money operations.
- No MAX-CHESS tester launch; R1 remains NO-GO.

## Next work package

**WP015.40 — Exact-Head CI Closure and Zero-Trust Account Onboarding.**

**Objective:** Finish all exact candidate-push and PR integration checks, then establish the new-account Cloudflare Access organization and least-privilege Portal staging policies without weakening the release gate.

**Immediate deliverable:** A complete green CI ledger plus verified Access app/policy/service-token evidence, followed by a protected staging release GO/NO-GO decision.
