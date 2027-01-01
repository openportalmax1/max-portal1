# MC-001.1 — Modular MAX Chess Engine Foundation

**Status:** SOURCE-BACKED ARCHITECTURE AND IMPLEMENTATION MAP — NOT ENGINE IMPLEMENTATION OR RUNTIME ACCEPTANCE  
**Repository:** `openportalmax1/max-portal1`  
**Branch:** `mc-001-1/modular-engine-foundation`  
**Base commit:** `84cfe903daf8fc238dc077580c93f3f229bd2aa9`  
**Product:** MAX Chess MC-001 / `max1.chess.app`  
**Scope:** establish the six-module boundary and a safe board/rules adapter plan.

## 1. Decision and preservation rules

MC-001 is a modular reconstruction generation. It is not represented as recovery of the missing proprietary MAX-CHESS engine or the original MAX-QGA source package.

The first implementation should adapt the existing `chess.js` 1.x rules dependency. It must not introduce a parallel handwritten rules engine while the current application already uses `chess.js` for local gameplay, replay and legality.

Preserve these evidence classes independently:

- **Recovered source:** repository artifact, exact path, blob SHA and revision.
- **Reconstruction:** new MC-001 module and adapter source.
- **Experimental intelligence:** MAX-QGA candidate heuristics, opening data and owner-supplied observations.
- **External comparison:** Stockfish or another engine, identified as an external result.
- **Runtime verified:** exact revision and reproducible command/environment evidence.
- **Accepted:** explicit qualification criteria and owner disposition passed.

Do not merge or overwrite historical source, change production bindings, migrate databases, deploy, activate payments or claim runtime acceptance as part of this work package.

## 2. Existing source baseline

The following artifacts were fetched from repository `main` and inspected. Their presence and content are source evidence only; no runtime test is implied.

| Existing artifact | Blob SHA | Source-backed finding |
|---|---|---|
| `apps/marketplace/src/chess/localGame.ts` | `728b721ea63b40d52451730f586ad285fbca730f` | `createLocalGame()` returns a new `Chess()`. Its comment explicitly says the owner's MAX-CHESS engine is not connected. |
| `apps/marketplace/src/chess/MaxChess.tsx` | `c7d0cd79b508c1334611a22785f26ddaca6f4c8f` | Arena imports `Chess` directly, uses it as live/study state, creates a module Worker for `practice.worker.ts`, and defaults the view to 3D. It imports the existing `BattleStudio` and `ChessScene`. |
| `apps/marketplace/src/chess/BattleStudio.tsx` | `5a21c016ce5f266d6ab1bd53590fed1f093220c0` | Replay reconstructs positions with `Chess`; 3D replay uses the existing `ChessScene`. Keep this integration; do not rebuild it. |
| `apps/marketplace/src/chess/maxChessDoctrine.ts` | `e70f894bc6670215d4433feb671ac6765a613c19` | Contains descriptive pressure telemetry and a deterministic minimax demo selector capped at depth 3. The source explicitly says this is not a chess engine or strength estimate. |
| `apps/marketplace/src/chess/maxChessPressure.ts` | `448f1d95d11e4bf735b63db045c34f59a6c18330` | A separate pressure implementation with overlapping but non-identical telemetry. Preserve both until a differential audit establishes compatibility. |
| `apps/marketplace/src/chess/__tests__/maxChessDoctrine.test.ts` | `fb9d3bdd7c9e3538919cf90a09e3c0036ba73cca` | Existing Vitest coverage for opening scaffolds, 64-square telemetry, king-ring danger, knight escape geometry, pawn anchors, deterministic legal selector output, terminal positions and depth bounds. |
| `apps/marketplace/package.json` | `28148b2d85d90b3875a912effe44fe3cd45e5f14` | Marketplace dependency is `chess.js ^1.4.0`; scripts include Vitest, typecheck and build. |
| Root `package.json` | `420d1404232746925125545a672ab0729825b690` | Workspace requires Node `>=22.12.0`; marketplace-specific build/test scripts and Playwright entry point exist. |

### 2.1 Important source-level discrepancy to preserve

The two pressure modules are not interchangeable without review:

- `maxChessDoctrine.ts` counts its pawn-anchor heuristic only from the White-trailing-pawn branch and returns a non-negative anchor score.
- `maxChessPressure.ts` computes a signed `+0.35 / -0.35` contribution depending on the trailing pawn's color.

Do not silently consolidate, rename or recalibrate these metrics in MC-001.3. First add differential fixtures, record expected legacy outputs and decide which contract is authoritative. Until then, label both outputs as experimental.

### 2.2 Current integration boundary

- Arena and study state are `chess.js` instances inside `MaxChess.tsx`.
- The computer practice path uses `practice.worker.ts` through `preparePracticeRequest`; it is not evidence of a proprietary MAX-CHESS engine.
- Battle Studio and the 3D replay board already exist and are imported by the current MAX-CHESS view.
- The current application is 3D-first in source, with a selectable 2D view; this work must not downgrade or duplicate the immersive scene.

## 3. Target module layout

Use the existing application namespace rather than introducing an unrelated app-level `src/index.ts`:

```text
apps/marketplace/src/chess/
  engine/
    board.ts
    book.ts
    eval.ts
    search.worker.ts
    index.ts
  ui/
    hud.ts
```

The six requested responsibilities map to these paths:

| Blueprint module | Target path | Ownership |
|---|---|---|
| Core state and rules | `engine/board.ts` | Immutable state contract and `chess.js` adapter |
| Repertoire book | `engine/book.ts` | UCI-keyed repertoire and legal book-move selection |
| Distortion evaluator | `engine/eval.ts` | Material/PST baseline and explicitly experimental MAX-QGA terms |
| Search and worker | `engine/search.worker.ts` | Isolated search requests, cancellation, iterative deepening and engine-source labeling |
| Telemetry and HUD | `ui/hud.ts` | Presentation-neutral telemetry contracts/adapters; existing React/Three UI remains the renderer |
| Entrypoint/facade | `engine/index.ts` | Public engine API and orchestration; not a replacement for the app's React entrypoint |

The `engine/index.ts` facade is intentionally distinct from the marketplace's root entrypoint. Browser bundling should use Vite's module-worker support already used by the application, rather than stripping TypeScript manually for production.

## 4. Shared contracts

The first release of the module boundary should use serializable data across worker/UI boundaries. Do not pass mutable `Chess` instances, Three.js objects, React state or class instances through `postMessage`.

Illustrative contract (the final implementation may refine field names while preserving semantics):

```ts
export type Color = "w" | "b";
export type Promotion = "q" | "r" | "b" | "n";

export interface EngineMove {
  from: string;          // algebraic square, e.g. "e2"
  to: string;            // algebraic square, e.g. "e4"
  promotion?: Promotion;
  uci: string;           // e.g. "e7e8q"
  san: string;           // derived by the rules adapter
  flags: string;         // chess.js move flags, normalized at boundary
}

export interface GameState {
  fen: string;           // canonical rules state
  turn: Color;
  historyUci: readonly string[];
  ply: number;
  status: "playing" | "check" | "checkmate" | "stalemate" | "draw";
}

export interface ICVProfile {
  profileId: string;
  version: string;
  identityRef?: string;
  permittedHeuristics: readonly string[];
}

export interface EvaluationBreakdown {
  materialCp: number;
  pieceSquareCp: number;
  tensionCp: number;
  distortionCp: number;
  totalWhiteCp: number;
  sideToMoveCp: number;
  profileId?: string;
  profileVersion?: string;
  evidenceClass: "calculated" | "experimental";
}

export interface SearchRequest {
  requestId: string;
  fen: string;
  historyUci?: readonly string[];
  maxDepth: number;
  maxNodes?: number;
  timeBudgetMs?: number;
  mode: "max-native" | "hybrid-verify";
  profile?: ICVProfile;
}

export interface SearchResult {
  requestId: string;
  bestMoveUci: string | null;
  bestMoveSan?: string;
  evalCp: number;
  nodes: number;
  completedDepth: number;
  principalVariationUci: readonly string[];
  source: "max-native" | "stockfish-external" | "comparison";
  engineVersion: string;
  evaluationVersion: string;
  profileId?: string;
  profileVersion?: string;
  cancelled: boolean;
}
```

### Contract invariants

1. FEN is the canonical serialized board/rules state. The adapter reconstructs a fresh `Chess` instance per operation; it never mutates caller-owned state.
2. UCI is the stable move identity for repertoire keys, worker messages and persisted move history. SAN is presentation/context and must be derived from the authoritative rules adapter.
3. A move is accepted only if the rules adapter confirms it is legal in the supplied FEN.
4. Evaluation exposes both White-relative and side-to-move-relative values. Negamax consumes the latter; UI may display either only when its perspective is explicit.
5. All MAX-QGA distortion terms are bounded, separately reported and versioned. They may not override checkmate, forced legality or terminal draw rules.
6. A result must carry engine/evaluation/profile identity and evidence class. External-engine results must never be labelled native MAX execution.
7. Worker messages are request-scoped. A new request, explicit cancellation or worker termination must not allow a stale result to mutate the live game.
8. ICV context is an explicit, permission-checked profile input. Do not put secrets, private memory payloads or unrestricted identity data into worker messages or browser storage.

## 5. Module implementation and acceptance map

### 5.1 `engine/board.ts` — first implementation target

**Implementation:** wrap `chess.js` 1.x. Keep the library as the sole rules authority for MC-001. Do not write a second pseudo-legal generator or check filter.

Required public functions:

- `createInitialState(): GameState`
- `parseFEN(fen: string): GameState`
- `toUCI(move: EngineMove): string`
- `parseUCI(uci: string): { from: string; to: string; promotion?: Promotion }`
- `generateLegalMoves(state: GameState): EngineMove[]`
- `applyMove(state: GameState, uci: string): GameState`
- `getPositionStatus(state: GameState): GameState["status"]`

Implementation notes:

- Convert verbose `chess.js` legal moves to normalized `EngineMove` values.
- Preserve castling, en-passant target, halfmove clock, fullmove number and promotion through FEN and move application.
- Maintain UCI history as an immutable array. Do not assume FEN alone preserves repetition history; draw/repetition adjudication that depends on prior moves must retain the move sequence or use a separately specified history contract.
- Do not hand-roll an 8x8 grid as a second source of truth. A read-only grid projection may be provided to UI consumers.
- Reject malformed FEN/UCI with typed errors. Do not silently reset to the initial position.
- Expose terminal status from the rules library and keep claimable-draw policy separate from automatic game-over policy.

**Acceptance tests:**

- Initial position has exactly 20 legal moves.
- Standard perft reference fixtures agree at selected depths; record the exact FEN and expected node counts in the test.
- Castling: both sides' legal castling moves are represented correctly; castling rights disappear after king/rook movement and after the relevant rook is captured.
- En passant: a valid en-passant capture is generated and applied; an en-passant move exposing the moving side's king is rejected by legal-move generation.
- Promotion: all four promotion choices are available and serialized with the UCI suffix.
- Check/checkmate/stalemate and insufficient-material/automatic-draw states are classified correctly.
- Repetition and claimable draw handling use preserved move history and match policy.
- Applying an illegal move leaves the input state unchanged and returns a typed failure.
- FEN → state → FEN round-trip preserves all six FEN fields.
- Color-swap/mirror fixtures confirm orientation handling without changing legal-move semantics.

### 5.2 `engine/book.ts` — repertoire lookup

**Implementation:** use a versioned map keyed by space-joined UCI history. Every candidate is checked against the legal move list before it can be returned.

Required interface:

- `BOOK_TABLE`
- `lookupBookMove(historyUci: readonly string[], legalMoves: readonly EngineMove[]): EngineMove | null`
- `getBookMetadata(): { bookId: string; version: string; evidenceClass: string }`

Initial test fixtures may include:

- Queen's Gambit Accepted: `d2d4 d7d5 c2c4` → `d5c4`.
- Sicilian Alapin prefix: `e2e4 c7c5` → `c2c3`.
- Ruy Lopez prefix: `e2e4 e7e5 g1f3 b8c6` → `f1b5`.
- Italian Game prefix: `e2e4 e7e5 g1f3 b8c6` → `f1c4`.

These are opening-line scaffolds, not a recovered MAX-QGA corpus. Do not label them canonical MAX-QGA repertoire until the original book/corpus is recovered and reconciled.

Exit to search when the exact history key is absent, or when the mapped move is not legal. Never force a stale or illegal book move.

### 5.3 `engine/eval.ts` — evaluation and distortion

**Implementation:** separate pure, deterministic baseline terms from optional profile terms.

- Material and piece-square values are versioned constants.
- PST indexing must be color-normalized and mirrored for Black.
- The central-tension and imbalance terms must be calculated from the supplied board, not from unverified labels or free-form narrative.
- Every heuristic has a named coefficient, explicit bound and test fixture.
- The distortion contribution must remain materially smaller than a pawn unless a later calibrated specification explicitly changes the bound.
- Terminal rules dominate: checkmate and forced terminal scores are not offset by style/distortion terms.
- Return both White-relative and side-to-move-relative scores and a component breakdown.

Do not copy the current `maxChessDoctrine.ts` or `maxChessPressure.ts` formula wholesale and rename it as MAX-QGA. First reconcile their differences and retain legacy outputs as fixtures. The MAX-QGA candidate in `max-space3T/Planetary-max` remains a separately versioned candidate with incomplete empirical provenance, not a validated engine.

### 5.4 `engine/search.worker.ts` — search execution

**Implementation:** dedicated module worker; iterative deepening negamax with alpha-beta, legal move ordering, bounded budgets and cancellation.

- Search consumes only serialized `SearchRequest` data.
- Worker creates its own rules state; it never receives a live UI `Chess` object.
- Search stops on max depth, node budget, time budget, cancellation or terminal position.
- Include a deterministic move-ordering policy and stable tie-breaking for reproducible tests.
- Return best move, completed depth, node count, principal variation and provenance.
- A cancelled/stale request cannot publish a result as current.
- Keep the UI responsive; progress messages are optional and throttled.

Modes:

- `max-native`: custom MAX evaluation/search implementation only. Do not claim strength parity without independent benchmark evidence.
- `hybrid-verify`: call a separately identified Stockfish WASM worker/service and compare outputs. Record both sources and the comparison method. Stockfish output remains external, not MAX-native.

### 5.5 `ui/hud.ts` — telemetry boundary

Keep this module presentation-neutral. It should define and normalize HUD data, not create a second board renderer.

- Accept immutable `GameState`, `SearchResult` and `EvaluationBreakdown`.
- Distinguish legal move facts, calculated metrics, experimental distortion and external engine comparison.
- Provide stable event shapes for the existing React/Three scene and Battle Studio.
- Do not directly mutate Arena, study, replay or Battle Studio state.
- Preserve existing 3D board, camera, lighting, animation, fallback, Battle Studio and replay components.

### 5.6 `engine/index.ts` — public facade

Expose a single stable facade for the six modules. It should own construction and worker lifecycle, not React component rendering.

- Initialize from FEN/history or the standard initial state.
- Expose legal moves, apply move, evaluate, search, cancel and engine identity.
- Route a legal book move before search.
- Validate every returned best move against the current position before application.
- Keep live Arena, imported Study and read-only Battle Studio replay contexts isolated.
- Integrate through a narrow adapter in the existing MAX-CHESS view; do not replace the existing application entrypoint or Battle Studio.

## 6. Test and runtime plan

The repository already has relevant unit and browser suites. Extend rather than duplicate them.

Existing source tests include:

- `apps/marketplace/src/chess/__tests__/maxChessDoctrine.test.ts`
- `tests/playwright/marketplace/max-chess-studio.spec.ts`
- `tests/playwright/marketplace/max-chess-spatial.spec.ts`
- `tests/playwright/marketplace/max-chess-qualification.spec.ts`

The four test blobs previously inspected at candidate `a712c0824c5a9c072827df6eb27d679e68a8c9a6` were identical between `main` and the WP015.13 branch. This is historical source comparison, not test execution.

Relevant scripts (source inspected):

- `npm run test -w @max/marketplace`
- `npm run typecheck -w @max/marketplace`
- `npm run build:marketplace`
- `npm run test:e2e:marketplace`
- `npm run typecheck --workspaces`

Runtime acceptance requires exact candidate SHA, Node version, dependency install state, command, exit code, logs and artifacts. The commands above have not been executed as part of MC-001.1. No test/build/device result is claimed.

## 7. Work sequence and exit criteria

| Work package | Scope | Exit criteria |
|---|---|---|
| MC-001.1a | Board/rules adapter | Immutable FEN/UCI contract; legal move, castling, en-passant, promotion, draw and terminal tests |
| MC-001.1b | Book adapter | Versioned UCI keys, legal-move validation and correct exit-to-search behavior |
| MC-001.1c | Evaluation contract | Symmetry, perspective, bounded terms, deterministic breakdown and differential legacy fixtures |
| MC-001.1d | Search worker | Legal best move, budgets, cancellation, deterministic provenance and node telemetry |
| MC-001.1e | HUD/facade integration | Existing Arena/Battle Studio/3D scene connected without state leakage or duplicate renderer |
| MC-001.1f | Runtime qualification | Unit, typecheck, build, Playwright and physical-device evidence on a pinned revision |

## 8. Current disposition

- Existing `chess.js` local rules adapter: **SOURCE VERIFIED; currently used for local gameplay**.
- Proprietary MAX-CHESS engine: **NOT RECOVERED / NOT CONNECTED**.
- Doctrine selector: **EXPERIMENTAL SHALLOW HEURISTIC; NOT A PROPRIETARY ENGINE**.
- MAX-QGA opening corpus and physical archive: **NOT RECOVERED / NOT VERIFIED**.
- Current pressure implementations: **TWO DISTINCT SOURCE IMPLEMENTATIONS; DIFFERENTIAL AUDIT REQUIRED**.
- Battle Studio and immersive 3D: **EXISTING SOURCE INTEGRATION; PRESERVE AND EXTEND**.
- MC-001 modular modules: **SPECIFIED; NOT YET IMPLEMENTED**.
- Tests/build/runtime/device acceptance for this work package: **NOT EXECUTED**.

**Next WP:** MC-001.1a — Board and Rules Adapter.  
**Objective:** Implement the immutable FEN/UCI contract on top of the existing `chess.js` rules authority without changing current Arena behavior.  
**Immediate deliverable:** `engine/board.ts` plus focused unit tests for legal moves, special moves, terminal states and serialization.
