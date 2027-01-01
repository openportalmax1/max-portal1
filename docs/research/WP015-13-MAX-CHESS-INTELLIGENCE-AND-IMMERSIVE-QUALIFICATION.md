# WP015.13 — MAX-CHESS Intelligence and Immersive Experience Qualification

**Status:** SOURCE AUDIT AND TEST PLAN — NOT RUNTIME ACCEPTANCE OR RELEASE APPROVAL  
**Target repository:** `openportalmax1/max-portal1`  
**Target baseline:** `84cfe903daf8fc238dc077580c93f3f229bd2aa9` (MAX-CHESS source baseline recorded by WP015.12)  
**Work branch:** `wp015-13/max-chess-intelligence-recovery`  
**Audit date:** 2027-01-01

## 1. Purpose and boundary

WP015.13 turns the recovered source inventory into an executable qualification plan for the existing MAX-CHESS intelligence and immersive experience. It does not replace Battle Studio, rebuild the 3D board, claim recovery of the original eight archetypes, or authorise production operations.

Preserve the distinction between:
- **Recovered original:** exact artifact and provenance verified.
- **Reconstructed generation:** source exists, but original-generation equivalence is not established.
- **Source integrated:** imported or called by the target application.
- **Runtime verified:** exact revision executes in a reproducible environment.
- **Accepted:** defined tests, evidence and independent disposition pass.

No PR merge, production deployment, database migration, production identity activation or live-money operation is authorised by this work package.

## 2. Source baseline and findings

### 2.1 Immersive 3D scene

Inspected source files in the target branch:
- `apps/marketplace/src/chess/ChessScene.tsx` — blob `ad225ce706d48d599500aeecc27d9ee960ec67ac`.
- `apps/marketplace/src/chess/visuals/renderer.ts` — blob `4ff14a33848462ee51619ae157291bacda163d66`.
- `apps/marketplace/src/chess/visuals/boardStage.ts` — blob `5ec26b7808baa584d05b0922815ee5bc5917ccc7`.
- `apps/marketplace/src/chess/visuals/pieceModels.ts` — blob `cc15e6a02ae9681924458caaa941528531b084e5`.
- `apps/marketplace/src/chess/MaxChess.tsx` — blob `c7d0cd79b508c1334611a22785f26ddaca6f4c8f`.
- `apps/marketplace/src/chess/arena.css` — blob `116b39c71ab7cfd7d6896a2f4d7519e34ae95aa2`.
- `apps/marketplace/src/chess/max-chess.css` — blob `6a4f86abfef6094ef55dae655a4620049cb1c80e`.

Verified source properties:
- `MaxChess.tsx` initialises the view as `3d`; the 3D scene is the default path, not a decorative screenshot.
- Native rendering uses Three.js `WebGLRenderer`, antialiasing, sRGB output and shadow mapping. Renderer pixel ratio is capped at 2.
- The board stage builds a lit scene with multiple directional/hemisphere lights, procedural studio reflections, environment stages, detailed board geometry and appearance presets.
- Piece models are generated from authored geometry profiles and configurable collections, with a reduced-detail software path.
- The scene provides orbit rotation, zoom limits, camera rotation controls, board orientation, move animation, square picking, responsive resizing and reduced-motion handling.
- WebGL context loss invokes a fallback path. The renderer abstraction includes a software-board renderer; source also includes focus restoration and a user-facing recovery message.
- Touch interaction uses pointer events, a drag threshold and `touchAction = none`; interactive controls have minimum touch-target sizing in the arena stylesheet.
- CSS keeps a square responsive scene and stacks the play layout at narrower widths.

**Disposition:** immersive 3D is materially implemented in source and is the default presentation. It is not yet proven to be a complete immersive product or physically accepted on desktop/mobile devices. A software/2D fallback is a resilience mechanism, not a replacement for the 3D-first product requirement.

### 2.2 Battle Studio and replay

Inspected source files:
- `apps/marketplace/src/chess/BattleStudio.tsx` — blob `5a21c016ce5f266d6ab1bd53590fed1f093220c0`.
- `apps/marketplace/src/chess/BattleTimeline.tsx` — blob `886caed51b5b65b022ff406f9e0adb1c838e1f0b`.
- `apps/marketplace/src/chess/maxChessDoctrine.ts` — blob `e70f894bc6670215d4433feb671ac6765a613c19`.
- `apps/marketplace/src/chess/localGame.ts` — blob `728b721ea63b40d52451730f586ad285fbca730f`.

Source-integrated capabilities include:
- replay timeline, previous/next move, play/pause, selectable replay speed and capture/check highlights;
- verified move facts from recorded move objects and a replayed `chess.js` position;
- read-only optional 3D replay board;
- piece-career, pressure-shift and king-ring telemetry;
- temporal pressure timeline, reversals, lens comparisons, RenderDesk and Competitive views;
- twelve editorial archetype lenses and a synthetic showcase, explicitly labelled as hypotheses / reconstructed material;
- source-position evidence and narrative/candidate interpretation separated from objective move facts.

The local play path remains governed by `chess.js`. `localGame.ts` explicitly says the owner's proprietary MAX-CHESS engine is not connected to that local play path. `maxChessDoctrine.ts` describes its selector as a bounded deterministic demo selector, not a chess engine; its telemetry weights are experimental, not calibrated engine evaluations or win probabilities.

**Disposition:** Battle Studio is integrated at source level and has substantial reconstructed functionality. It is not runtime accepted. The original eight archetypes, original commentary system, original named flow-state model, original interplay model and original hidden-layer taxonomy remain **NOT RECOVERED**. The current twelve-entry catalogue must remain a separate generation.

### 2.3 Initial code-level risk probes for qualification

The inspected `BattleStudio.tsx` reconstructs replay frames from the move sequence. The existing suite already exercises several replay journeys and draft-isolation paths. Additional edge cases remain important: empty sequences and incomplete analysis input, because the analysis reconstruction path reads the first move's `before` position. This is a test target, not a confirmed defect.

Replay and live-game separation has partial browser coverage: current specs compare Arena state/PGN before and after review, replay, and archive operations. Extend the assertions to cover all supported paths and state fields rather than duplicating the existing happy-path tests.

## 3. Qualification matrix

| ID | Area | Required test | Acceptance evidence |
|---|---|---|---|
| IMM-01 | Native WebGL2 | Existing `max-chess-spatial.spec.ts` checks WebGL2 availability, canvas visibility, a live context and piece/target hits; it also exercises `WEBGL_lose_context`. Retain these browser checks, then run the exact candidate on physical desktop/mobile devices and verify first frame, stable resize and GPU/browser details. | Existing browser assertions plus physical-device matrix, console log, captured canvas/context evidence and candidate commit SHA. |
| IMM-02 | 3D-first | `max-chess-spatial.spec.ts` enters `/max-chess` without selecting 2D and checks the native scene canvas; other specs often switch to 2D for board-label assertions. Add an explicit default-mode assertion and a 3D Battle Studio replay-board assertion if not already present in the inspected suite. | Browser assertion of initial 3D mode and replay board, plus screen recording on each device class. |
| IMM-03 | Camera and spatial controls | Existing inspected specs do not establish complete rotate/zoom/reset/orientation bounds or drag-versus-tap camera behaviour. Add targeted pointer/trackpad tests and physical touch evidence. | Automated pointer tests and physical touch/trackpad evidence. |
| IMM-04 | Chess interaction | Existing spatial spec tests piece/target hits and promotion through the fallback; studio/qualification specs cover ordinary moves and checkmate. Add explicit castling and en-passant fixtures and per-ply rendered-board versus authoritative `chess.js` FEN comparison. | Deterministic move fixtures and FEN/render consistency report. |
| IMM-05 | Animation | Existing browser specs assert resulting positions and move history, not frame-level animation correctness for all move types. Add animation completion/duplication checks and reduced-motion coverage. | Frame-level assertions, no duplicate/missing pieces and reduced-motion test. |
| IMM-06 | Resilience | Existing spatial spec forces WebGL2 creation failure and tests fallback/promotion; it also loses the native context. Qualification spec dispatches a synthetic `webglcontextlost` event and checks focus transfer. These are useful browser simulations, not physical GPU restoration evidence. Add recovery/retry and real-device/browser coverage. | Controlled browser test, recovery transcript and successful return to native 3D. |
| IMM-07 | Mobile/accessibility | Existing qualification spec emulates touch at 390×844 and 768×1024; it also tests keyboard operation/focus transfer. Studio spec checks a 390px review layout. These are emulated Chromium tests, not physical touch-device or full accessibility audits. Add landscape, drag-versus-tap, screen-reader and target-size checks. | Physical-device matrix and accessibility audit. |
| IMM-08 | Performance | Measure startup, frame pacing, memory and GPU load on defined low/mid/high device tiers; test repeated route mount/unmount and appearance changes. | Reproducible performance traces and leak check. |
| REP-01 | Replay reconstruction | Studio spec exercises previous/next, capture selection, lens comparison, review replay and piece career; qualification spec exercises archived replay at ply zero and final ply. Add exhaustive per-ply FEN/SAN oracle comparison for representative games. | Per-ply FEN equality report. |
| REP-02 | Replay edge cases | Existing specs cover promotion, checkmate and repetition draw. Doctrine unit tests cover legal selection and no-legal-move positions; the pre-existing test did not compare repeated outputs, so deterministic repeatability remained unverified. Add empty/one-move sequences, invalid PGN, incomplete analysis, castling and en passant replay fixtures. | Regression tests with explicit expected outcomes. |
| REP-03 | Live-state isolation | Studio spec snapshots the live Arena PGN around imported review; it also returns from replay to the live board. Qualification spec checks active draft preservation around archived replay/rematch. Extend coverage to live FEN, history, result and every 3D replay/lens path. | Before/after state snapshots and browser test. |
| REP-04 | Playback lifecycle | Studio spec covers play/pause, manual history selection and return to live. Speed changes, end-of-sequence stop, source switching and timer cleanup/unmount are not established by inspected assertions; add focused fake-timer tests. | Fake-timer tests and no orphan timers. |
| INT-01 | Evidence classes | Every displayed item is tagged or structurally distinguishable as verified fact, calculation, candidate, experiment or narrative. | Schema tests and rendered review examples. |
| INT-02 | Pressure telemetry | Recompute weighted attack maps from each replay FEN; verify deltas, king-ring counts and square labels. Do not present pressure as advantage. | Independent deterministic oracle fixtures. |
| INT-03 | Commentary and flow | Require source positions, counterevidence, uncertainty and legal-line support; distinguish heuristic pressure momentum from the unrecovered original flow-state model. | Reviewed annotated game set with reviewer dispositions. |
| INT-04 | Archetype integrity | Keep the twelve hypotheses labelled noncanonical; do not map them to the missing original eight. | UI assertions, catalogue provenance and owner review. |
| INT-05 | Engine boundary | Verify no doctrine demo output is represented as proprietary MAX-CHESS engine analysis or validated best move. | Route/data-flow test and copy review. |
| INT-06 | MAX-QGA boundary | Verify candidate MAX-QGA metrics remain supplied/unverified unless source logs and reproducible experiments are attached. | Provenance and evidence-ledger audit. |

## 4. Execution sequence

1. Preserve and run the existing suites listed in §4.1 before adding tests.
2. Add only the uncovered deterministic replay/telemetry cases mapped in §3; do not duplicate existing doctrine, promotion, draw, replay, WebGL fallback or emulated-touch assertions.
3. Add only uncovered browser cases: camera bounds/gestures, frame-level animation/reduced motion, exhaustive FEN equality, missing replay edge cases, playback timer cleanup and expanded live-state isolation.
4. Run the exact candidate through typecheck, unit tests, browser tests and production build in a nonproduction environment.
5. Run the physical-device matrix and record device/browser/GPU details.
6. Publish a qualification report with failures, exclusions, screenshots/video, logs and exact candidate SHA.
7. Obtain independent review and owner disposition before any release-scope decision.

No test is considered passed unless its exact command, environment, commit SHA and result are recorded. No screenshot or source inspection alone proves runtime acceptance.

### 4.1 Existing repository test entry points (source inspected; not executed)

The repository root `package.json` declares Node `>=22.12.0` and these relevant scripts:
- `npm run test -w @max/marketplace` — runs the marketplace Vitest config.
- `npm run typecheck -w @max/marketplace` — runs the marketplace TypeScript check.
- `npm run build:marketplace` — runs the marketplace TypeScript check and Vite production build.
- `npm run test:e2e:marketplace` — runs Playwright with `playwright.marketplace.config.ts`; that config starts the marketplace and Pages development servers and targets Chromium.
- `npm run typecheck --workspaces` — workspace-wide TypeScript check.

The inspected `apps/marketplace/vitest.config.ts` includes `src/chess/__tests__/**/*.test.ts` and `src/components/**/*.test.tsx`. The inspected marketplace Playwright config uses `tests/playwright/marketplace`, one worker, Chromium and retained traces on failure. The root `test` script additionally runs the repository-level unit config and `max-core` tests; these are broader checks, not substitutes for the marketplace-specific command.

The following configured-glob files were directly retrieved and inspected from the repository default branch (source presence only; their contents may differ from the WP015.13 feature-branch merge base and must be compared at the candidate SHA before execution):

| File | Existing assertions inspected | Qualification mapping |
|---|---|---|
| `apps/marketplace/src/chess/__tests__/maxChessDoctrine.test.ts` — current candidate blob `e7dcb0b47dd4305fd5f140ccdd98332f78e58676` | Opening PGN scaffolds; 64-square telemetry; king-ring danger; knight escape count; blocked pawn pair; legal move selection; repeated-result equality; null on no legal moves; bounded depth. | INT-02 partial; doctrine selector guardrails. Does not validate proprietary engine strength. |
| `tests/playwright/marketplace/max-chess-studio.spec.ts` — blob `272d225aacacdec483ebd159908fb5be74704efe` | Battle Studio previous/next, play/pause, capture navigation, lens comparison; Arena PGN preservation around imported Review; mobile-width Review; repetition draw and manual history selection. It exercises Review replay, not archived-game replay. | REP-01/03/04 partial; INT-04 UI path partial. |
| `tests/playwright/marketplace/max-chess-spatial.spec.ts` — blob `ad69e3fdac5c997fedd40a865cb41b64d72cb5fb` | Spatial HUD shared-position isolation; viewport fit; forced WebGL2 unavailability/fallback and promotion; native WebGL2 canvas hit testing and context-loss fallback. | IMM-01/02/04/06 partial; spatial handoff. |
| `tests/playwright/marketplace/max-chess-qualification.spec.ts` — blob `300eb24623801ebd2a6f345d1f38303314486fa1` | Software 3D keyboard interaction and focus transfer; synthetic context-loss event; emulated touch at 390×844 and 768×1024; rematch/archive replay at ply zero and final ply with draft isolation. This is the suite containing archived-replay assertions. | IMM-06/07 partial; REP-01/03 partial. |

The browser specs are located under the root `tests/playwright/marketplace` directory (not under `apps/marketplace`). The Vitest config includes the doctrine test path. Playwright config uses Chromium and a single worker. Historical source-provenance snapshot: the four file blobs above were fetched from both `main` and the candidate branch at `7e7282915654648b07bf252b5f0bb6a32397e`; all four SHA values matched at that revision. This is not a claim about later branch heads. The doctrine test was subsequently strengthened with a repeated-result equality assertion; that assertion is committed but still requires exact-head execution. Source presence and test assertions do not establish that any test passes.

**Coverage conclusion:** the project already has meaningful functional coverage. Additions should target the explicit gaps in §3 rather than creating parallel suites for behaviours already asserted. The inspected suite hashes are now recorded above.

### 4.2 Execution status and environment boundary

- Historical candidate source revision audited: `a712c0824c5a9c072827df6eb27d679e68a8c9a6` (documentation branch; the four test blobs were recorded as matching `main` at that revision).
- No GitHub Actions workflow run or commit status was returned for this candidate revision.
- The connected repository interface provided source retrieval, PR review and workflow-status inspection, but no checked-out workspace or remote command-execution result. Therefore none of the npm commands in §4.1 has been run in this work session.
- No test is reported PASS/FAIL. Unit tests, Playwright, typecheck and production build remain **NOT EXECUTED** for this candidate.
- Physical desktop/mobile, GPU and accessibility acceptance remain **NOT EXECUTED**.

## 5. Dependencies and blockers

- Physical desktop and mobile hardware/browser evidence is not present in this source audit.
- This audit did not execute the repository's build, typecheck, unit tests or browser tests. The commands above are discovered entry points, not passing results.
- Four matching chess suites have been located, inspected and re-fetched from both `main` and the current candidate branch head; all four blob SHAs match exactly. Their assertions provide partial coverage only; runtime execution remains outstanding.
- The proprietary MAX-CHESS engine remains unrecovered and unconnected to the local play path.
- The original eight archetypes and first-generation intelligence definitions remain unrecovered.
- MAX-QGA physical archive bytes, full 17-node package and underlying empirical logs remain unverified.
- Customer-facing BEEMAX continuity and production identity/multiplayer operations remain outside this source qualification.

## 6. Recovery custody request

The historical recovery chain identifies inaccessible source bundles for the original master, independent reconstruction, integrated reconstruction and product finalisation. Continue requesting those exact task exports and bundle bytes from their custodians. If those exports are not accessible through connected sources, the next required input is one concrete authorized archive/repository pointer or the relevant exported bundle. Do not replace missing originals with the twelve-entry catalogue or a new reconstruction.

## 7. Acceptance decision

Current disposition:
- 3D-first source implementation: **IMPLEMENTED — SOURCE VERIFIED; RUNTIME / DEVICE ACCEPTANCE BLOCKED**.
- Battle Studio and replay: **IMPLEMENTED — SOURCE INTEGRATED; RUNTIME ACCEPTANCE BLOCKED**.
- Twelve-entry archetype lenses: **RECONSTRUCTED GENERATION; NOT THE ORIGINAL EIGHT**.
- Original eight and first-generation intelligence layers: **NOT RECOVERED**.
- Proprietary MAX-CHESS engine: **NOT RECOVERED / NOT CONNECTED**.
- Test execution, physical-device verification and release acceptance: **NOT PERFORMED / NOT ACCEPTED**.

This document is a qualification plan only. It does not change WP015 R1 gates, approve public release, merge a pull request, deploy production or activate payments.
