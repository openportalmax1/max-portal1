# WP015.36 — Exact-Head CI and Staging Acceptance Evidence

**Snapshot:** 2027-01-01  
**Repository:** `openportalmax1/max-portal1`  
**Branch:** `wp015-13/max-chess-intelligence-recovery`  
**Candidate head at snapshot:** `ba75980415fde93c6cddfacc1a9b968020e5dc4a`  
**PR:** #8 — open, draft, unmerged  
**Disposition:** CI IN PROGRESS; STAGING NOT DEPLOYED; PRODUCTION NO-GO

## 1. Exact candidate and verification runs

The candidate head is `ba75980415fde93c6cddfacc1a9b968020e5dc4a`. These GitHub Actions runs were associated with that head at the snapshot:

| Workflow | Run ID | Snapshot state | Result interpretation |
|---|---:|---|---|
| Marketplace & MAX-CHESS CI | 53196251080 | In progress | Typecheck step running; unit, chess-review integration, Marketplace API/customer journey, schema tests and bundle pending. |
| Runtime demonstration E2E | 53196251021 | In progress | Install and Pages build passed; Playwright root E2E running. |
| Workspace typecheck | 53196251015 | In progress | Checkout underway; typecheck not yet completed. |
| Dependency Security and SBOM | 53196251043 | Queued | No exact-head result yet. |
| Cloudflare build, test and deploy | 53196250968 | Queued | No exact-head result yet. |
| MAX-CORE checks | 53196251009 | Queued | No exact-head result yet. |
| Catalogue integrity | 53196250974 | Queued | No exact-head result yet. |
| OpenAPI checks | 53196251037 | Queued | No exact-head result yet. |

The PR event is not itself an exact checked-out-head guarantee. For every PR run, record both `github.event.pull_request.head.sha` and the actual checked-out `git rev-parse HEAD`; the normal `pull_request` checkout uses GitHub's synthetic merge ref. Exact-head runs must use an explicit candidate-branch dispatch or an explicit checkout of the candidate SHA. Do not promote a merge-ref pass into exact-head evidence.

## 2. Changes incorporated in this snapshot

- Corrected Marketplace SQLite test row normalization to compare a plain object rather than a null-prototype driver row.
- Added the Project ICV executor journal to the explicit Portal-forbidden schema inventory.
- Kept Project ICV operation journal ownership in the isolated Project ICV D1 schema rather than Portal's migration set.
- Added Project ICV gateway test isolation from an inherited executor service binding.
- Added a repeated-result equality assertion for `selectDoctrineMove`; source-level deterministic repeatability is now asserted, but the test remains unverified until the current-head unit test run completes.
- Corrected WP015.13 qualification documentation to identify the historical provenance snapshot, distinguish Review replay from archived replay, and avoid claiming deterministic selector coverage before the new equality assertion.
- Corrected WP015.14 to distinguish synthetic PR merge runs from exact-head runs and explicitly permit only disposable local D1 migrations required by local E2E tests. Remote, staging and production migrations remain prohibited by that qualification plan.

## 3. Staging architecture and boundary evidence

The unified staging workflow is defined in `.github/workflows/cloudflare-staging.yml`. It is restricted to `main` for all deployment jobs and orders work as: local verification and schema tests → exact-lockfile security/SBOM → isolated D1 migration → private specialist Workers → Portal and Marketplace → public smoke acceptance.

The five intended staging targets are Portal, Marketplace, Project ICV, Research Source and Exa Search. Portal, Marketplace and Project ICV use three distinct D1 databases in the new Cloudflare account. Marketplace staging is allowlisted to public catalogue GET routes; identity, checkout, payment, settlement, downloads, wardrobe, seller/owner intake, staff and control-plane routes are disabled. Project ICV owns its operation journal and provider accounting tables; Portal remains authoritative for workflows, sessions, assignments and capabilities.

Read-only inventory previously verified the three D1 databases were empty, with no application tables; only the pre-existing dashboard-template Worker existed. No staging D1 migration, application Worker deployment, specialist Worker deployment, secret write, DNS change or production mutation has been performed.

The Marketplace staging config uses a public workers.dev hostname for catalogue smoke acceptance. This is an intentionally public catalogue-only surface, not a private tester surface. No customer identity, private tester data or payment path may be exposed there.

## 4. Release blockers and explicit non-claims

- Exact-head CI is not green at this snapshot; multiple jobs remain queued or in progress.
- The local SQLite schema tests are source-configured, not certified until the current CI run completes.
- Cloudflare staging workflow has not been executed against `main`; PR checks cannot deploy staging.
- No custom domain, DNS, Cloudflare Access policy or controlled tester identity system is configured.
- Project ICV HMAC secret has not been provisioned to staging Workers.
- Research Source and Exa Search remain quota/provider fail-closed until their approved source catalog/key and quotas are configured.
- Marketplace production still lacks a certified independent production D1 lineage and configuration.
- The new Cloudflare account has no verified production D1 target.
- No payment activation, USDC acceptance, settlement, refund handling or live-money operation is enabled.
- MAX-CHESS R1 remains NO-GO pending original proprietary engine/eight-archetype provenance, full runtime/security/accessibility qualification, physical desktop/mobile testing and controlled-tester approval.

## 5. Next verification sequence

1. Poll all eight exact candidate-head PR workflows listed above and capture final run/job/step results.
2. Inspect and repair any failed step; rerun only failed jobs where appropriate, then verify the final run references the current head.
3. Obtain exact-head evidence separately from synthetic merge-ref evidence.
4. Re-run the local schema exporters/tests and staging boundary script in the protected main-branch workflow.
5. Only after all checks pass and the protected staging environment is approved may the unified workflow apply the three isolated staging migrations and deploy the five staging Workers.
6. Complete private service smoke tests, route-denial tests, health/quota tests, rollback evidence and controlled-access review before any tester cohort.
7. Keep production, domains, payment and MAX-CHESS R1 release gates closed until their independent acceptance evidence exists.

**Next work package:** WP015.37 — Exact-Head CI Completion and Staging Smoke Qualification.  
**Objective:** Complete current-head automated verification and establish end-to-end staging acceptance without crossing production or payment boundaries.  
**Immediate deliverable:** Final exact-head CI ledger, resolved failures, and a staging-ready acceptance report with explicit GO/NO-GO decisions.
