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
