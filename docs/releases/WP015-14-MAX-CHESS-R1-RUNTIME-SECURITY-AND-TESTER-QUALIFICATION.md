# WP015.14 — MAX-CHESS R1 Runtime, Security and Tester Qualification

**Status:** EXECUTION PLAN AND GATE REGISTER — NO RUNTIME RESULTS RECORDED  
**Programme:** MAX-CHESS R1 — Global Chess Platform: Foundational Release  
**Target repository:** `openportalmax1/max-portal1`  
**Work branch:** `wp015-13/max-chess-intelligence-recovery`  
**Baseline:** `84cfe903daf8fc238dc077580c93f3f229bd2aa9`  
**Qualification candidate:** record both the PR head SHA and GitHub synthetic merge SHA; exact-head runs must explicitly select the candidate branch/SHA  
**Date:** 2027-01-01

## 1. Purpose and release boundary

This work package advances the existing MAX-CHESS candidate from source audit toward reproducible runtime, security, physical-device and controlled-tester qualification. Local migrations against disposable test-only D1 databases are permitted where a declared test command requires them; this does not permit remote, staging or production migration under this qualification plan.

MAX-CHESS is owner-designated proprietary MAX// IP. This plan does not authorise public source disclosure, PR merge, staging/production deployment, D1 migration, production identity activation, payments, settlement or live-money activity.

A **controlled tester release** is a separately approved, access-controlled product trial. It is not the same as a public launch. The tester candidate may expose only an owner-approved feature and data list; it must not disclose proprietary engine source, original unreleased intelligence, research datasets, internal prompts, staff routes or secrets.

## 2. Evidence rules

Every result must include:
- exact repository, branch, full commit SHA and workflow run URL/ID;
- command/workflow name, Node/browser versions, operating system and dependency lockfile hash;
- start/end time, exit status, test count, skipped/pending count and failure output;
- artifact links and SHA-256 digests for logs, screenshots, traces and videos;
- device model, OS, browser version, GPU and WebGL renderer for physical-device runs;
- reviewer and explicit PASS / FAIL / BLOCKED / NOT RUN disposition.

A source file, configured test, workflow definition, review request or local UI screenshot is not a test result. A skipped test is not a pass. A CI run on another commit is not evidence for the candidate SHA. For `pull_request` events, GitHub's default `actions/checkout@v4` checks out the synthetic PR merge commit (`github.sha`), while `github.event.pull_request.head.sha` identifies the candidate branch head. Record both. The candidate branch now has non-deploying `push` verification triggers for Marketplace/MAX-CHESS, Runtime E2E, OpenAPI, MAX-CORE, workspace typecheck, Cloudflare build/test, catalogue integrity and Dependency Security/SBOM. A `push` event's `github.sha` is the exact pushed candidate commit and default checkout uses that commit. These runs provide exact-head evidence; retain the separate PR synthetic-merge runs for integration evidence. Manually dispatch a `workflow_dispatch` workflow on the candidate branch only when a rerun is needed; record the full run `head_sha` and verify the checkout SHA in its logs. Keep these runs separate from synthetic merge-commit integration results.

## 3. Exact-candidate automated verification

The candidate branch contains these workflow definitions:

| Workflow | Trigger and purpose | Release interpretation |
|---|---|---|
| `.github/workflows/ci-marketplace.yml` | Pull requests targeting `main` run typechecks, Marketplace unit tests, Worker chess-review tests, marketplace API/customer-journey/payment-safety/seller tests and Marketplace build. | Relevant R1 CI. Its staging deploy job is restricted to pushes on `main`, after verification. |
| `.github/workflows/runtime-e2e.yml` | Pull request, main push or manual dispatch; builds Pages, installs Chromium and runs root Playwright E2E. | Additional runtime regression suite; not a physical-device acceptance. |
| `.github/workflows/typecheck.yml` | Pull request, push or manual dispatch; runs workspace typecheck. | Workspace static verification. |
| `.github/workflows/cloudflare-ci.yml` | Pull request/push/manual dispatch; runs workspace typecheck/build/tests, OpenAPI checks, dry-run deploys and E2E; rollback checks in a separate job. | Broad integration verification. Its production deployment job is restricted to main and gated by an explicit approved SHA and production environment. |

**Safety interpretation:** PR-triggered verification is separate from deployment. The Marketplace workflow's staging deploy is restricted to a push on `main`; the broad Cloudflare production deploy is restricted to main and an explicit approved SHA. Do not change these conditions to make a candidate easier to test. No production or staging deployment is requested by WP015.14.

### 3.1 Candidate test commands

The Marketplace package declares Node `>=22.12.0`; the inspected GitHub Actions workflows pin Node 24. Use the workflow-pinned Node 24 environment for comparable CI evidence.

Run on the exact candidate SHA:
1. `npx tsc --noEmit -p apps/marketplace/tsconfig.json`
2. `npx tsc --noEmit -p apps/worker/tsconfig.json`
3. `npm run test -w @max/marketplace`
4. `npx vitest run apps/worker/test/chess-reviews.test.ts`
5. Marketplace API/customer journey/payment safety/seller tests as defined in `ci-marketplace.yml`.
6. `npm run build:marketplace`
7. `npm run test:e2e:marketplace` as a separate Marketplace browser suite, after confirming its server dependencies and config.
8. `npm run test:e2e` for the root Portal E2E workflow, recorded separately from Marketplace E2E. Its Playwright web server invokes `npm run db:migrate:local`; this is permitted only against the disposable local D1 test database created for that run.

Do not infer completion from the presence of these scripts. The current audit has not executed them. If the GitHub workflow cannot be started or no run appears, record BLOCKED/NOT RUN and do not claim a pass.

### 3.2 CI deployment boundary

The Marketplace CI file includes staging deployment only for `push` to `main`, and a separate production deployment only for `workflow_dispatch` on `main` with an exact approved SHA, production environment and boundary checks. The broad Cloudflare workflow similarly gates production deployment to `main` with `PORTAL_RELEASE_APPROVED_SHA`.

For this work package:
- do not push candidate commits to `main`;
- do not invoke production workflow dispatch;
- do not set release approval variables or secrets;
- do not apply remote, staging or production migrations or deploy Workers/Pages; local disposable test migrations described above are permitted;
- keep PR checks limited to non-deploying verification.

At the time of the original source audit, no PR workflow runs or commit status checks were returned for the recorded candidate head. That historical absence is **NO RUN EVIDENCE**, not a passing result or a proven CI failure. Later WP015.36 snapshots must record current run IDs, candidate head SHA, synthetic merge SHA and checked-out SHA separately.

## 4. Runtime and functional acceptance

### 4.1 Core chess and replay
- legal move generation, check/checkmate/stalemate, castling, en-passant, promotion, repetition and fifty-move rules;
- replay SAN/PGN reconstruction and FEN equality at every ply for representative games;
- empty, one-move, malformed PGN and incomplete analysis inputs;
- replay start/end, play/pause, speed changes, manual seek, timer cleanup and route unmount;
- live Arena game FEN, PGN, clocks, result and move history remain unchanged after Review, Studio and archive replay;
- no illegal move or stale frame after rematch, imported game or route transition.

### 4.2 3D-first experience
- initial route opens in native 3D without selecting a secondary mode;
- native WebGL2 canvas renders and remains interactive;
- camera rotate, zoom, reset, orientation and bounds behave correctly;
- piece selection, square picking, drag/tap, legal target feedback and promotion;
- castling/en-passant and move animations preserve board state;
- resize, orientation changes, reduced-motion and focus/keyboard behavior;
- WebGL loss/recovery and fallback do not silently redefine the product as 2D;
- Battle Studio's 3D replay board follows the same replay position as the timeline.

### 4.3 Intelligence claims
- distinguish objective move facts, deterministic calculations, candidates, experiments and narrative;
- pressure telemetry must not be labelled engine evaluation, winning probability, mobility or player skill;
- twelve reconstructed lenses remain labelled as hypotheses, not the original eight;
- synthetic showcase games remain synthetic;
- original eight, proprietary engine, original commentary, flow-state, interplay and hidden-layer systems remain NOT RECOVERED until exact source/provenance is supplied;
- MAX-QGA claims remain experimental until physical archive and empirical validation are independently checked.

## 5. Physical-device and accessibility matrix

Automated browser emulation is useful but insufficient for physical acceptance. Record at least:

| Tier | Required device class | Required checks |
|---|---|---|
| Desktop baseline | Current supported desktop OS, discrete/integrated GPU | WebGL2, first-frame time, frame pacing, camera, pointer/keyboard, resize, context recovery |
| Desktop constrained | Lower-power integrated GPU / memory-constrained system | scene quality adaptation, stability, thermal/resource behavior, graceful recovery |
| Mobile baseline | Physical supported Android device | touch selection/drag, camera gestures, orientation, viewport, keyboard/accessibility alternatives, WebGL2 |
| Mobile constrained | Lower-tier supported Android device | startup, memory pressure, frame pacing, context loss/recovery, reduced-detail fallback |

Record exact device model, OS build, browser version, GPU renderer, viewport, network condition, first-frame latency, median and low-percentile frame rate, memory observation, session duration, crashes and recovery. Define thresholds before collecting measurements; do not invent a passing threshold after seeing results.

Accessibility review must include keyboard-only use, focus order/visibility, screen-reader labels and announcements, contrast, target size, reduced motion, zoom/text scaling and touch alternatives. Emulated touch does not establish physical touch acceptance; automated axe checks do not establish full WCAG conformance.

## 6. Security and proprietary-IP release controls

### 6.1 Candidate security review
- scan exact candidate source and built artifacts for secrets, tokens, private keys and credentials;
- inspect browser bundle and source maps for proprietary engine/research code, internal prompts, private configuration and source leakage;
- inspect all API routes and response schemas for staff-only data, internal reasoning, research datasets and authorization bypass;
- verify origin checks, CORS, session lifecycle, role enforcement, guest restrictions, rate limiting and abuse controls;
- verify logs, traces, analytics and error responses do not leak personal data, credentials or protected IP;
- verify package notices, direct/transitive dependency licences, fonts, textures, models, sound and other assets;
- produce SBOM and licence report for exact lockfile;
- verify repository, CI, artifact, staging and tester permissions;
- ensure test accounts/data are synthetic or approved and are isolated from production data.

### 6.2 Tester access model
Before inviting testers, approve:
- named tester cohort and access owner;
- invite/authentication mechanism, role and expiry;
- permitted routes, features, data and supported devices;
- feedback/incident reporting and support process;
- logging/telemetry consent and retention;
- revocation, session termination and data deletion process;
- explicit non-disclosure and IP handling terms where legally appropriate;
- feature disclosure statement that matches implemented and validated capabilities.

Do not expose proprietary engine source or the original unreleased intelligence merely to make a tester experience appear complete. A controlled executable interface can be tested while protected logic remains server-side, if that architecture is actually implemented and security-verified.

## 7. Gate register

| Gate | Exit evidence | Current status |
|---|---|---|
| G-01 Exact-SHA CI | All required non-deploying checks green on the same full candidate SHA | NOT RUN / no run evidence returned |
| G-02 Chess correctness | Deterministic rule/replay oracle tests and zero unexplained failures | NOT EXECUTED |
| G-03 3D runtime | Native WebGL2 and spatial interaction on physical desktop/mobile devices | NOT EXECUTED |
| G-04 Accessibility | Documented keyboard, screen reader, contrast, reduced-motion and touch review | NOT EXECUTED |
| G-05 Security/IP leakage | Exact-artifact scan, API/auth review, SBOM and asset/licence disposition | NOT EXECUTED |
| G-06 Tester isolation | Approved cohort, least privilege, expiry/revocation, data boundary and feedback controls | NOT ACCEPTED |
| G-07 Original proprietary intelligence | Exact original engine/eight archetypes/commentary/flow/interplay/hidden-layer sources recovered and provenance verified, or explicitly excluded from a separately approved scoped tester tier | BLOCKED — original source missing |
| G-08 MAX-QGA | Physical archive and empirical evidence qualified, or accurately scoped as unavailable/experimental | BLOCKED — physical archive and validation outstanding |
| G-09 Independent review | Current-head Codex/CodeRabbit findings dispositioned; human QA and owner review | PENDING |
| G-10 Release authority | Written owner approval of exact SHA, feature/data disclosure, tester cohort and environment | NOT GRANTED |

## 8. Current disposition

The candidate has meaningful source implementation and configured CI workflows. No runtime, CI, physical-device, security or tester acceptance result is recorded in this work package. The absence of returned CI runs is not a pass.

The original proprietary engine and first-generation intelligence remain unavailable in the accessible source evidence. Do not advertise them as present in the candidate. A future limited tester scope may be considered only after the owner explicitly approves the exact feature disclosure and the applicable technical/security gates pass.

**No merge, staging/production deployment, remote migration, production identity activation, payment or live-money operation is authorised by this qualification plan. Local disposable test D1 migrations are permitted as stated above.**
