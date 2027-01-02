# WP015.14 — MAX-CHESS Visual Design Lineage & Preservation Audit

**Status:** PARTIAL — source-lineage comparison completed; rendered-image evidence and runtime visual verification remain blocked.  
**Audit baseline:** `openportalmax1/max-portal1` `main` at `84cfe903daf8fc238dc077580c93f3f229bd2aa9` (2027-01-01).  
**Audit branch:** `wp015-14/max-chess-visual-design-audit`.  
**Scope boundary:** documentation/evidence only. No source files, design assets, runtime behavior, deployments, branches or release state were changed by this audit.

## 1. Executive finding

The original CodeRabbit-era 3D design foundation is present in the ancestry of the current `main`. Two key CodeRabbit-coauthored commits are ancestors of the current baseline:

- [`443c09084a556751c09c44bfcbd2fe515b3f7de6`](https://github.com/openportalmax1/max-portal1/commit/443c09084a556751c09c44bfcbd2fe515b3f7de6) — “Refine native 3D in MAX-CHESS and share live and replay positions with the Portal-OS1 Spatial HUD” (2026-12-13).
- [`04220c19f13544ccc2cbc1f59e20bb22b30e1f42`](https://github.com/openportalmax1/max-portal1/commit/04220c19f13544ccc2cbc1f59e20bb22b30e1f42) — “Add MAX-CHESS Battle Studio with replay analysis and animated moves” (2026-12-13).

GitHub commit comparison confirms the current `main` head is descended from both commits. This establishes that the original CodeRabbit-era native 3D / Battle Studio implementation was not wholesale displaced by the qualification PR.

However, a later CodeRabbit-coauthored visual refinement exists at [`4c238517fb7f31834362087f691941715205aed1`](https://github.com/openportalmax1/max-portal1/commit/4c238517fb7f31834362087f691941715205aed1) (2026-12-28), titled “Build flush beveled MAX-CHESS tiles and project piece shadows in software 3D”. That commit is **not an ancestor of current `main`**. The commit comparison between it and current `main` reports diverged history (10 commits ahead from the refinement side and 5 commits not shared in the reverse comparison). The exact changes in this refinement are not present in the current main file blobs inspected.

**Disposition:** preserve the current main 3D foundation and Battle Studio. Do not replace them with the older recovered UI or branch wholesale. Separately retain the Dec-28 CodeRabbit refinement as a high-priority visual-parity candidate for selective porting after review and visual regression testing. The audit does not yet prove that the current main has retained every visual detail from the Dec-28 refinement.

## 2. Evidence and precedence register

| Generation / source | Evidence | Finding | Precedence |
|---|---|---|---|
| CodeRabbit-era native 3D foundation | Commit `443c090...`; current main is descended from it | Integrated in current main ancestry | Preserve |
| CodeRabbit-era Battle Studio | Commit `04220c1...`; current main is descended from it | Integrated in current main ancestry | Preserve |
| Later CodeRabbit 3D refinement | Commit `4c238517...`; branch `MAX-CHESS-TRUE-3D-BOARD-REALISM-WP001` in `openportalmax/max-portal1` | Not in current main ancestry; relevant refinements absent from inspected main blobs | Preserve separately; assess selective port |
| Current MAX-CHESS implementation | `openportalmax1/max-portal1@84cfe903...` | Three.js scene, procedural piece models, appearance presets, orbit camera, native/software renderer path and Battle Studio source are present | Current implementation baseline |
| Historical visual assets | Historical tree includes `apps/marketplace/public/max-chess.svg` | Icon/vector asset only; not proof of rendered 3D design | Historical reference only |
| Actual design screenshots | No MAX-CHESS-specific rendered screenshots located in the inspected chess source tree | Not surfaced / not verified | Evidence blocker |

## 3. Specific visual refinement comparison

The Dec-28 commit `4c238517...` changes the following files:

- `apps/marketplace/src/chess/visuals/boardStage.ts`: introduces `playingSurface`, a custom beveled tile geometry with stepped bevel rings, revised board seating, higher shadow-map resolution, shadow bias/normal-bias tuning.
- `apps/marketplace/src/chess/softwareBoard.ts`: adds projected piece-shadow rendering in the software renderer and tile receiver masking.
- `apps/marketplace/src/chess/visuals/pieceModels.ts`: adjusts foot radii by piece type to seat pieces flush on tiles and give pawns more clearance.
- `apps/marketplace/src/chess/visuals/renderer.ts`: probes WebGL2 availability on the actual canvas before creating the native renderer, to enter fallback when WebGL2 is unavailable.
- `apps/marketplace/src/chess/ChessScene.tsx`: uses the shared `playingSurface` for piece/capture placement.
- `apps/marketplace/src/chess/__tests__/visualCollections.test.ts`: adds bounds and ray-picking tests for all 64 beveled tiles in both renderer budgets.

The current main versions inspected do contain Three.js rendering, procedural piece collections, a software-renderer fallback, and a camera/light/material system. But the corresponding current main files do **not** contain the exact Dec-28 refinement changes: the board stage still builds the frame/inlay and existing tile stage without the custom beveled tile geometry; the software renderer does not contain the projected-shadow receiver path; piece feet use the prior common radius; and the native renderer constructs WebGLRenderer without the new explicit WebGL2 probe.

This is a file-level comparison, not a visual judgement. It establishes missing source changes, not how noticeable the difference is in a rendered scene.

## 4. Asset and screenshot findings

- No MAX-CHESS-specific PNG/JPEG/WebP/GIF rendered screenshots or board/piece texture assets were located in the inspected current main chess source tree.
- The historical branch includes `apps/marketplace/public/max-chess.svg`, but this is not a rendered screenshot of the 3D experience.
- The current visual system is substantially procedural/code-generated (Three.js geometry, materials, lighting and environment/reflection setup); absence of image assets does not mean absence of a 3D design.
- Generic repository UX screenshots under `docs/architecture/design/evidence/` are not identified as MAX-CHESS captures and must not be presented as chess evidence.
- CodeRabbit did not produce the requested image comparison. Its response on PR #3 explicitly says “Review failed — The pull request is closed.” The response provides a text walkthrough of the qualification-plan document only.

## 5. PR #3 and qualification status

PR [#3 — WP015 MAX-CHESS R1 Q5+ Release Qualification](https://github.com/openportalmax1/max-portal1/pull/3) is merged and closed. Its head was `325e8edbc960f7ef2e8ec318804ba42fd17b05ba`; the merge produced `84cfe903daf8fc238dc077580c93f3f229bd2aa9`. Its only changed file was `docs/releases/MAX-CHESS-R1-QUALIFICATION.md`. It did not change MAX-CHESS implementation files or import visual refinements.

The request for CodeRabbit to surface images was posted as [comment 8296553859](https://github.com/openportalmax1/max-portal1/pull/3#issuecomment-8296553859), after PR #3 had closed. The earlier CodeRabbit response [comment 8282112562](https://github.com/openportalmax1/max-portal1/pull/3#issuecomment-8282112562) is a failed-review notice, not a visual review. No images or image manifest were attached.

The Cloudflare bot comment on PR #3 reports the Worker preview build failed and was not deployed for commit `325e8ed`. This is a qualification-document PR signal, not a current runtime test of the MAX-CHESS visual application.

## 6. Required next evidence

1. Capture the current main implementation at the exact commit SHA using a reproducible local build or authorized preview. Include desktop and mobile screenshots and the exact route, viewport, browser/device, build command and commit.
2. Render the Dec-28 refinement branch/commit separately in an isolated worktree. Capture equivalent screenshots with the same position, camera, appearance preset, lighting and viewport.
3. Produce a labelled side-by-side comparison for board geometry/bevels, piece seating and silhouettes, materials/reflections, light/shadows, camera/perspective, move/capture animations, selection/hover states, responsive layouts and WebGL2/software fallback.
4. Verify whether the first CodeRabbit-era 3D foundation (Dec-13) is visually represented in current main, beyond ancestry alone.
5. Compare all files from `4c238517...` against current main at file/behavior level; classify each as equivalent, absent, superseded or incompatible.
6. Port only individually approved refinements, in a separate PR, with visual regression tests and preserved provenance. Do not merge the historical branch wholesale and do not replace the current implementation with the historical branch.
7. Keep the original eight archetypes and the later twelve-entry catalogue separate as required by the WP015.12 recovery register.

## 7. Explicit limitations

- No application build, browser session, Playwright run, device capture or screenshot rendering was executed in this audit.
- The exact first-arriving CodeRabbit design images, if any existed outside the inspected Git trees, remain unlocated.
- No claim is made that current main visually matches the Dec-13 screenshots or the Dec-28 refinement.
- No merge, deployment, migration, release approval or product-design substitution was performed.

## 8. Work package disposition

**WP015.14 — PARTIAL / EVIDENCE BLOCKED.**

**Completed:** commit ancestry check; current-main versus Dec-28 refinement source comparison; asset-tree search; PR #3/CodeRabbit response verification; preservation/preference disposition recorded.

**Outstanding:** actual rendered screenshots and matched visual comparison; full behavior-level parity review; selective-port decision.

**Next WP015.15 — MAX-CHESS 3D Refinement Parity & Visual Capture.**

**Objective:** render current main and the Dec-28 CodeRabbit refinement at pinned commits under identical conditions; establish the visual delta and recommend a file-by-file selective port without displacing the current main implementation.

**Immediate deliverable:** desktop/mobile screenshot set, reproducibility manifest, side-by-side comparison and a file-by-file parity/port decision register. No merge or production deployment is implied.
