# WP015.36 — Exact-Head CI and Staging Acceptance Evidence

**Snapshot:** 2027-01-01  
**Repository:** `openportalmax1/max-portal1`  
**Branch:** `wp015-13/max-chess-intelligence-recovery`  
**Candidate head at snapshot:** `7082289918c7cab283835fcbad6321680836466c`  
**PR:** #8 — open, draft, unmerged  
**Disposition:** EXACT-HEAD PUSH CHECKS QUEUED; PR MERGE-REF CHECKS QUEUED; CLOUDFLARE ACCESS NOT ENABLED; STAGING MIGRATION/DEPLOYMENT BLOCKED; PRODUCTION NO-GO

## 1. Exact candidate and verification runs

The candidate head is `7082289918c7cab283835fcbad6321680836466c`. Exact-head push runs use the pushed commit SHA and default checkout; the separate PR runs use GitHub's synthetic merge ref and are retained as merge-integration evidence.

| Workflow | Exact-head push run | Snapshot state | PR merge-ref run | Snapshot state |
|---|---:|---|---:|---|
| Marketplace & MAX-CHESS CI | 53196887634 | Queued | 53196892145 | Queued |
| Runtime demonstration E2E | 53196887629 | Queued | 53196892162 | Queued |
| Workspace typecheck | 53196887637 | Queued | 53196892217 | Queued |
| Dependency Security and SBOM | 53196887651 | Pending | 53196892131 | Queued |
| Cloudflare build, test and deploy | 53196887654 | Queued | 53196892115 | Queued |
| MAX-CORE checks | 53196887638 | Queued | 53196892124 | Queued |
| Catalogue integrity | 53196887677 | Queued | 53196892134 | Queued |
| OpenAPI checks | 53196887645 | Queued | 53196892235 | Queued |

Historical verification: Marketplace & MAX-CHESS CI run `53196127420` passed on earlier candidate `cbe6d4353f4e33e42507a801b22f4bc13c8da462`, including typechecks, MAX-CHESS unit tests, chess-review integration, Marketplace API/customer journey, Marketplace build, isolated Portal and Marketplace schema export/validation, and the staging route/infrastructure boundary. It does not certify the current head.

The candidate branch now triggers non-deploying push checks for all eight workflows above. For push events, `github.sha` and default checkout identify the exact pushed candidate commit. PR checks remain separate synthetic-merge integration runs; do not mix the two evidence classes.

## 2. Changes incorporated in this snapshot

- Corrected Marketplace SQLite test row normalization to compare a plain object rather than a null-prototype driver row.
- Added the Project ICV executor journal to the explicit Portal-forbidden schema inventory.
- Kept Project ICV operation journal ownership in the isolated Project ICV D1 schema rather than Portal's migration set.
- Added Project ICV gateway test isolation from an inherited executor service binding.
- Added a repeated-result equality assertion for `selectDoctrineMove`; source-level deterministic repeatability is now asserted, but the test remains unverified until the current-head unit test run completes.
- Corrected WP015.13 qualification documentation to identify the historical provenance snapshot, distinguish Review replay from archived replay, and avoid claiming deterministic selector coverage before the new equality assertion.
- Corrected WP015.14 to distinguish synthetic PR merge runs from exact-head runs and explicitly permit only disposable local D1 migrations required by local E2E tests. Remote, staging and production migrations remain prohibited by that qualification plan.
- Added a Cloudflare Access preflight to the unified staging workflow. It must verify a self-hosted Access app on the exact Portal staging workers.dev hostname, an owner-only exact-email Allow policy, a separate reusable Service Auth policy for the CI token, and only those two policies attached to the app before any staging migration can run.

## 3. Staging architecture and boundary evidence

The unified staging workflow is defined in `.github/workflows/cloudflare-staging.yml`. It is restricted to `main` for all deployment jobs and orders work as: local verification and schema tests → exact-lockfile security/SBOM → Cloudflare Access preflight → isolated D1 migration → private specialist Workers → Portal and Marketplace → authenticated Portal and public catalogue smoke acceptance. If Access preflight fails, no remote staging migration or Worker deployment occurs.

The five intended staging targets are Portal, Marketplace, Project ICV, Research Source and Exa Search. Portal, Marketplace and Project ICV use three distinct D1 databases in the new Cloudflare account. Marketplace staging is allowlisted to public catalogue GET routes; identity, checkout, payment, settlement, downloads, wardrobe, seller/owner intake, staff and control-plane routes are disabled. Project ICV owns its operation journal and provider accounting tables; Portal remains authoritative for workflows, sessions, assignments and capabilities.

Read-only inventory reverified the three D1 databases remain empty apart from Cloudflare's internal `_cf_KV` table; only the pre-existing dashboard-template Worker exists, with no Durable Object namespaces, Pages projects or zones. No staging D1 migration, application Worker deployment, specialist Worker deployment, secret write, DNS change or production mutation has been performed.

The Marketplace staging config uses a public workers.dev hostname for catalogue smoke acceptance. This is an intentionally public catalogue-only surface, not a private tester surface. No customer identity, private tester data or payment path may be exposed there.

## 4. Release blockers and explicit non-claims

- Exact-head CI is not green at this snapshot; multiple jobs remain queued or in progress.
- The local SQLite schema tests are source-configured, not certified until the current CI run completes.
- Cloudflare staging workflow has not been executed against `main`; PR checks cannot deploy staging.
- Cloudflare Access is not enabled for the new account: the Access API returned `access.api.error.not_enabled` (HTTP 403). There are no zones/custom domains and no Access app or policy. The documented `workers.dev` hostname-protection path is available after Zero Trust onboarding, but onboarding requires a team name and plan selection in the dashboard.
- Before staging can proceed, enable Cloudflare Zero Trust Access, create a self-hosted app for `max-portal-staging.openportalmax1.workers.dev`, attach (1) a reusable Allow policy restricted to the chosen owner email and (2) a reusable Service Auth policy restricted to the staging CI service token, then configure the matching GitHub `staging` environment variables/secrets. The workflow preflight verifies these controls and blocks all remote staging writes until they pass.
- No custom domain, DNS or controlled tester identity system is configured.
- Project ICV HMAC secret has not been provisioned to staging Workers.
- Research Source and Exa Search remain quota/provider fail-closed until their approved source catalog/key and quotas are configured.
- Marketplace production still lacks a certified independent production D1 lineage and configuration.
- The new Cloudflare account has no verified production D1 target.
- No payment activation, USDC acceptance, settlement, refund handling or live-money operation is enabled.
- MAX-CHESS R1 remains NO-GO pending original proprietary engine/eight-archetype provenance, full runtime/security/accessibility qualification, physical desktop/mobile testing and controlled-tester approval.

## 5. Next verification sequence

1. Poll the eight exact-head push workflows and eight PR merge-ref workflows for the current candidate head; capture final run/job/step results separately.
2. Inspect and repair failures; require green exact-head checks plus merge-ref integration checks.
3. Complete Zero Trust onboarding and create the owner-only and CI Service Auth policies; populate the documented GitHub environment values and secrets.
4. Re-run the protected main-branch staging workflow. Its Access preflight must pass before any remote D1 migration or Worker deployment.
5. Only after all checks and Access controls pass may the unified workflow apply the three isolated staging migrations and deploy the five staging Workers.
6. Complete private service smoke tests, route-denial tests, health/quota tests, rollback evidence and controlled-access review before any tester cohort.
7. Keep production, custom domains, payment and MAX-CHESS R1 release gates closed until their independent acceptance evidence exists.

**Next work package:** WP015.37 — Exact-Head CI Completion and Zero-Trust Staging Readiness.  
**Objective:** Complete current-head automated verification and enable a verified private Portal staging boundary before any remote staging mutation.  
**Immediate deliverable:** Final exact-head CI ledger, verified Cloudflare Access app/policies, and a staging-ready acceptance report with explicit GO/NO-GO decisions.


## Latest continuation — WP015.38 (2027-01-01)

**Candidate head:** `5eea2d2c5cf93f29d0536cab6a20676675b1830f`  
**PR #8:** open, draft, unmerged.  
**Disposition:** EXACT-HEAD SECURITY PASS; OTHER EXACT-HEAD CHECKS QUEUED; ACCESS ONBOARDING BLOCKED; NO REMOTE STAGING WRITES.

### Exact-head verification

- Exact-head push Dependency Security/SBOM run `53197587365`: **PASS**. Exact lockfile install, full and production dependency audits, CycloneDX 1.6 generation, independent schema validation, critical/high gate and artifact upload all completed successfully.
- At the immediately preceding exact candidate `8c43f9afb186ade4a1a9c806d9d3d06537066d51`, Marketplace & MAX-CHESS run `53197251959` passed all typechecks, chess unit and Worker integration tests, Marketplace customer/API tests, bundle build, isolated Portal/Marketplace schema export and validation, and route/infrastructure boundary checks. Dependency/SBOM run `53197251976` also passed. These are historical parent-head results, not certification of `5eea2d2`.
- OpenAPI PR merge-ref run `53197256133` passed at the synthetic merge ref for `8c43f9a`; it is not exact-head evidence.
- The eight exact-head push workflows at `5eea2d2` were queued at this snapshot: Marketplace/MAX-CHESS `53197587254`, Runtime E2E `53197587206`, workspace typecheck `53197587214`, Security/SBOM `53197587365`, Cloudflare build/test `53197587321`, MAX-CORE `53197587252`, catalogue integrity `53197587231`, and OpenAPI `53197587273`. Only Security/SBOM is complete; no results are claimed for the others.
- PR merge-ref checks were also queued/in progress and are tracked separately from exact-head push runs.

### Staging workflow repair

- Inspection found the preceding commit had corrupted `.github/workflows/cloudflare-staging.yml`: the specialist deployment shell block was truncated, and duplicate/incomplete `deploy-apps` and `acceptance` job fragments were present.
- Restored the complete 366-line unified staging workflow from the last known-good revision, retaining the Zero Trust Access preflight ahead of all remote D1 migrations.
- Portal's committed staging config remains `workers_dev = false`. After Access preflight succeeds, the application deploy job creates a temporary CI-only Wrangler config with `workers_dev = true` and deploys that config. The committed staging config is not weakened. Marketplace remains a separate public catalogue-only staging surface.
- This repair is committed at `5eea2d2`; the candidate-head Cloudflare checks are still pending. The unified deployment workflow has not been run on `main`.

### Current infrastructure and remaining blockers

- A fresh Cloudflare Access API check again returned HTTP 403, `access.api.error.not_enabled`, for account `3967f13e9c6ce899f4e177c113734a1e`. This is an account onboarding gate, not a missing application/policy configuration that can safely be bypassed.
- Cloudflare's documented onboarding requires opening the Zero Trust dashboard, choosing the organization/team name, and completing plan selection. Only after onboarding can the self-hosted Portal staging application, owner-only Allow policy and CI Service Auth policy be created and verified. The API preflight intentionally blocks migration/deployment until then.
- Current specialist configs remain fail-closed: Project ICV uses its isolated D1 and Workers AI with billable providers disabled and a zero-dollar budget; Research Source has a zero daily quota; Exa Search is disabled; all three specialist Workers have workers.dev and preview URLs disabled.
- Portal committed config keeps workers.dev and previews disabled. Marketplace is intentionally public only for allowlisted catalogue reads; identity, checkout, payments, settlement, downloads, fulfilment, seller/owner intake, staff and Portal control-plane routes remain disabled.
- No remote D1 migrations, Worker deployments, HMAC secret writes, DNS/custom-domain changes, production mutations, payment activation or live-money operations have occurred. The three staging D1 databases remain isolated and empty.

### Next sequence

1. Complete all eight exact-head push checks and the separate PR merge-ref checks for `5eea2d2`; repair any failures and repeat against the resulting head.
2. Complete Cloudflare Zero Trust onboarding in the account dashboard, then create and verify the exact Portal workers.dev Access application, owner Allow policy, CI Service Auth policy and service-token credentials.
3. Populate the protected GitHub `staging` environment only after the Cloudflare objects and token are verified.
4. Run the protected main-branch unified staging workflow; Access preflight must pass before isolated migrations or Worker deployment.
5. Perform staged health, service-binding, route-denial, quota, rollback and tester-access acceptance. Keep production, payments and MAX-CHESS R1 release gates closed.

**Next WP:** WP015.39 — Exact-Head CI Closure and Zero-Trust Onboarding.  
**Objective:** Finish exact candidate verification and establish a verified authenticated Portal staging boundary without bypassing release gates.  
**Immediate deliverable:** Green exact-head/merge-ref evidence ledger plus verified Access policy and staging GO/NO-GO record.
