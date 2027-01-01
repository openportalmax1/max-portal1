# WP015.15 — MAX-CHESS Candidate Execution and Evidence Ledger

**Repository:** `openportalmax1/max-portal1`  
**PR:** #8 — draft, unmerged  
**Branch:** `wp015-13/max-chess-intelligence-recovery`  
**Baseline main:** `84cfe903daf8fc238dc077580c93f3f229bd2aa9`  
**Ledger opened:** 2027-01-01  
**Purpose:** Record reproducible exact-commit execution evidence. This file is not itself evidence that tests passed.

## 1. Candidate identity

| Field | Value |
|---|---|
| Candidate before ledger commit | `3cfe867894c0918d9874db8bc0f2742c845ffa23` |
| Ledger commit | Populate from GitHub commit response |
| Candidate under test | Must be the PR head SHA after this commit |
| Workflow run ID / URL | PENDING |
| Lockfile digest | PENDING |
| Node version | CI workflow specifies Node 24 |
| Runner | GitHub-hosted `ubuntu-latest` |

The candidate SHA must be copied from the workflow run's head SHA, not inferred from the current branch after the fact. If the PR head changes while a run is active, preserve the run's SHA and open a new ledger row for the new candidate.

## 2. Exact-SHA automated results

No workflow run or commit status was returned for the preceding candidate `3cfe867894c0918d9874db8bc0f2742c845ffa23` when this ledger was opened. No test/build command has been executed by this ledger operation.

| Check | Workflow command | Result | Run / evidence |
|---|---|---|---|
| Marketplace TypeScript | `npx tsc --noEmit -p apps/marketplace/tsconfig.json` | PENDING | PENDING |
| Worker TypeScript | `npx tsc --noEmit -p apps/worker/tsconfig.json` | PENDING | PENDING |
| Marketplace unit tests | `npm run test -w @max/marketplace` | PENDING | PENDING |
| Worker chess review integration | `npx vitest run apps/worker/test/chess-reviews.test.ts` | PENDING | PENDING |
| Marketplace API / journey / payment safety / seller tests | Commands listed in `.github/workflows/ci-marketplace.yml` | PENDING | PENDING |
| Marketplace production bundle build | `npm run build:marketplace` | PENDING | PENDING |
| Workspace typecheck | `npm run typecheck` | PENDING | PENDING |
| Portal build | `npm run build -w @portal/pages` | PENDING | PENDING |
| Portal browser E2E | `npm run test:e2e` | PENDING | PENDING |
| D1 rollback/reapplication tests | `npx vitest run tests/migrations/rollback.spec.ts tests/migrations/runtime-seed.spec.ts` | PENDING | PENDING |

**Interpretation:** PENDING means no verified result has been collected. A workflow definition is not an execution. A skipped, cancelled or non-applicable check is not PASS and must be separately recorded with its reason.

## 3. Runtime, device and accessibility evidence

| Area | Required evidence | Result |
|---|---|---|
| Chess rules/replay | Exact test output covering special moves, terminal states and replay reconstruction | NOT EXECUTED |
| Battle Studio | Functional replay, timeline, lens and 3D-board synchronization | NOT EXECUTED |
| Native 3D | Physical WebGL2 browser/device evidence | NOT EXECUTED |
| Mobile | Physical Android touch/orientation/context-recovery evidence | NOT EXECUTED |
| Desktop constrained hardware | GPU/resource/frame-pacing and recovery evidence | NOT EXECUTED |
| Accessibility | Keyboard, screen reader, contrast, zoom, target-size and reduced-motion review | NOT EXECUTED |
| Security/IP exposure | Exact-build secret scan, bundle/source-map/API review, SBOM and asset licence review | NOT EXECUTED |

For each execution attach timestamp, exact SHA, environment/device details, raw logs, screenshots/traces where appropriate, exit status, skipped count, reviewer and artifact digest.

## 4. Review evidence

| Reviewer | Reviewed commit | Status |
|---|---|---|
| Codex | Older commits `f72411d036` and `7e72829156` | Historical feedback only; not current-head approval |
| CodeRabbit | No current-head result verified in this ledger | PENDING |
| Human QA / owner | No current-head acceptance recorded | PENDING |

Previously reported outdated Codex inline findings were corrected and marked resolved. Resolution of outdated comments is not a fresh review of this candidate.

## 5. Release-gate disposition

| Gate | Disposition |
|---|---|
| Exact-SHA CI | BLOCKED pending workflow execution and review |
| Chess correctness | BLOCKED pending executed tests |
| 3D/device | BLOCKED pending physical-device evidence |
| Accessibility | BLOCKED pending assessment |
| Security/IP | BLOCKED pending exact-artifact review |
| Controlled tester isolation | NOT ACCEPTED |
| Original eight / first-generation intelligence | NOT RECOVERED |
| Proprietary MAX-CHESS engine | NOT RECOVERED / NOT CONNECTED |
| MAX-QGA physical archive and empirical validation | OUTSTANDING |
| Release authority | NOT GRANTED |

## 6. Deployment and change-control boundary

The pull-request workflow is intended to run non-deploying verification on PR synchronization. The Marketplace staging job is restricted to pushes to `main`; the Marketplace production job requires manual dispatch on `main` and an approved exact SHA. The broad Cloudflare production job is also main-only and release-gated.

This work package does not authorize:
- merging this PR or pushing to `main`;
- dispatching production workflows or changing release approval variables/secrets;
- staging or production deployments;
- database migrations or production identity changes;
- payments, settlement or live-money activity.

## 7. Current disposition

**R1: NO-GO.** This ledger begins evidence collection but contains no passing runtime or security results. Reassess only after the exact candidate workflow completes and required physical-device, security, IP, tester-isolation and owner-approval evidence is attached.


## 8. WP015.16 execution addendum — 2027-01-01

### 8.1 Candidate and external check identity

- Exact candidate SHA: `a9ccb465f425394fe2dc78c3c3016bd008091ccf`.
- Cloudflare Workers Builds build UUID: `5172b094-b3c9-42b5-8bce-7a663110be93`.
- Cloudflare check run: `164641800156` — `Workers Builds: max-portal1`.
- Build started: `2027-01-01T16:40:33.965Z`; stopped: `2027-01-01T16:41:38.451Z`.
- Build trigger: push event for branch `wp015-13/max-chess-intelligence-recovery`; commit hash matches the exact candidate above.
- This was a Cloudflare Workers Builds run, not a GitHub Actions workflow run.

### 8.2 Verified outcome

| Step | Observed outcome | Disposition |
|---|---|---|
| Environment initialization | Completed | PASS |
| Dependency install | Completed with Node 24.22.1 / npm 10.9.2 | PASS, with audit warning below |
| Root `npm run build` — Portal Pages TypeScript + Vite build | Completed | PASS |
| Root `npm run build` — Marketplace TypeScript + Vite build | Completed | PASS |
| Wrangler preview command | Failed before preview deployment | FAIL / BLOCKED |
| MAX-CHESS unit tests | Not part of this Workers Builds command | NOT RUN |
| Worker chess-review tests | Not part of this Workers Builds command | NOT RUN |
| Marketplace API/customer journey/payment/seller tests | Not part of this Workers Builds command | NOT RUN |
| Workspace typecheck | Not part of this Workers Builds command | NOT RUN |
| Browser E2E / physical-device / accessibility | Not run by this build | NOT RUN |

The build output included Portal and Marketplace 3D chess bundles, including `ChessScene`, `MaxChessDesk`, `MaxChess`, `three-core` and `three-webgl` assets. This verifies bundling only; it does not verify browser runtime, WebGL2 hardware, game behavior or release readiness.

### 8.3 Preview failure root cause

Cloudflare Workers Builds executed the configured command `npx wrangler preview`. Wrangler attempted an API request against account `99960cd7f2ea8da54f2a37fa3d8beda3` and returned authentication error `10000`. The build log then identified that the authenticated Cloudflare account was `3967f13e9c6ce899f4e177c113734a1e`, and explicitly warned that the configured account ID did not match an authenticated account.

Both `wrangler.toml` and `wrangler.marketplace.toml` on `main` and the candidate branch contain the legacy account ID `99960cd7f2ea8da54f2a37fa3d8beda3`. Their blob contents are unchanged between those refs. The connected account ID alone does not establish which account is the intended owner/target for every Worker and D1 resource. Do not rewrite configuration or repoint resources without explicit target confirmation and resource mapping.

No preview URL was returned; the build outcome is `fail`. The log shows the preview command failed at authentication. No successful preview or production deployment is evidenced by this run.

### 8.4 Security and build-quality signals

- `npm clean-install` reported **7 dependency vulnerabilities: 1 low, 1 moderate, 4 high and 1 critical**. The build log does not include package/advisory details. This is a release-blocking signal pending a full `npm audit --json` and dependency/SBOM review; it is not yet a verified attribution to a specific direct dependency or MAX-authored code.
- Vite warned that the Portal main JavaScript chunk is larger than 500 kB after minification (reported 577.96 kB) and suggested code splitting. Record as a performance investigation item, not a build failure.
- Marketplace emitted an `INEFFECTIVE_DYNAMIC_IMPORT` warning for `ChessScene.tsx` because the module is also statically imported by `MaxChess.tsx`. Record as a bundle/code-splitting investigation item, not a functional failure.

### 8.5 GitHub Actions diagnosis

The four workflow files `ci-marketplace.yml`, `runtime-e2e.yml`, `typecheck.yml` and `cloudflare-ci.yml` exist on the PR base `main` and have the same blobs on the candidate branch. Their declared `pull_request` triggers therefore exist in the base workflow definitions. Nevertheless, the GitHub Actions workflow-run query returned no runs for the exact candidate, and the commit status endpoint returned no classic statuses. The GitHub check-runs endpoint returned the Cloudflare Workers Builds check and a CodeRabbit check, but no GitHub Actions check was observed.

Repository Actions enablement/permissions could not be read with the connected GitHub integration. Therefore the cause of absent GitHub Actions runs remains **UNRESOLVED**; do not claim Actions are disabled. PR draft status alone is not established as the cause.

### 8.6 Updated gate disposition

- Portal + Marketplace production builds: **PASS** for exact SHA `a9ccb465f425394fe2dc78c3c3016bd008091ccf` in Cloudflare Workers Builds.
- Preview build command: **FAIL** due legacy account-ID/authentication mismatch; no successful preview URL.
- GitHub Actions suites: **NO RUN EVIDENCE**; reason unresolved.
- Dependency security: **BLOCKED** pending advisory-level audit of 7 reported vulnerabilities, including 1 critical.
- Chess unit/integration/API/browser tests: **NOT RUN** by the observed Cloudflare build.
- Physical-device, WebGL2, accessibility and controlled-tester qualification: **NOT RUN**.
- No production deployment, database migration, PR merge or live-money operation was performed or authorised.

**R1 remains NO-GO.**
