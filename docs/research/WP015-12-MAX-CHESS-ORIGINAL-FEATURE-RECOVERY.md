# WP015.12 — MAX-CHESS Original Feature Recovery and Qualification Register

**Status:** SOURCE AUDIT / RECOVERY IN PROGRESS — NOT A RELEASE APPROVAL  
**Product:** MAX-CHESS R1 — Global Chess Platform: Foundational Release  
**Target baseline:** `openportalmax1/max-portal1@84cfe903daf8fc238dc077580c93f3f229bd2aa9` (inspected MAX-CHESS implementation baseline)  
**Historical source candidate:** `jurreaumax1354/max-portal@1b585dd1b66d4042fe8a664e65dc8569097c801d` (separate repository; not integrated into the target baseline)  
**Audit date:** 2027-01-01  
**Rule:** Preserve original source and lineage. A later implementation, reconstructed feature or test fixture must never be relabelled as the original.

## 1. Purpose

This register tracks the complete MAX-CHESS product recovery scope, including the original intellectual and gameplay architecture. R1 is not accepted by the presence of a board alone.

The required scope includes:

- immersive 3D-first chess play and spatial presentation;
- MAX-CHESS rules, engine, analysis and move intelligence;
- MAX-QGA and the Queen's Gambit Accepted research lineage;
- the original eight archetypes, with their exact identities, characteristics, behaviours and interactions;
- chess commentary and contextual interpretation;
- evolving game-flow state, momentum and rhythm;
- player/game interplay: plans, counterplans, exchanges, pressure, initiative and response;
- hidden strategic, positional and psychological layers;
- replay, review, Academy, Arena, Studio and the complete customer journey;
- BEEMAX natural-language accompaniment and continuity across MAX-CHESS routes;
- secure identity, privacy, multiplayer, commercial and release operations.

## 2. Evidence and status vocabulary

Use these statuses consistently:

- **RECOVERED ORIGINAL:** exact original artifact, revision and provenance located.
- **IMPLEMENTED — SOURCE VERIFIED:** implementation exists in an inspected revision; this does not imply production activation or acceptance.
- **PARTIAL / RECONSTRUCTED:** some behaviour exists, but the original specification or complete behaviour is not established.
- **CONNECTED:** integrated with its intended upstream/downstream runtime; connection must be evidenced.
- **RUNTIME VERIFIED:** exact candidate executes in a reproducible environment.
- **ACCEPTED:** acceptance evidence and independent disposition exist.
- **NOT RECOVERED:** source or original specification not located in inspected materials.
- **BLOCKED:** a known dependency, control or evidence gate prevents acceptance.

Source existence, tests, builds, previews, hardware evidence, production deployment and release approval are separate facts.

### Repository and lineage boundary

- **Target implementation:** `openportalmax1/max-portal1@84cfe903daf8fc238dc077580c93f3f229bd2aa9`. This is the active MAX-CHESS R1 qualification target. Its source contains the Three.js chess scene, local chess.js rules path, doctrine demo/heuristic code, the twelve-entry editorial archetype catalogue, and Battle Studio imported by `MaxChess.tsx`. The catalogue file blob is `8d99a93e4a0d2576f7092ac04bf4331a02deaa3e`. The target's `docs/architecture/MAX-CHESS-ANALYSIS.md` explicitly labels the analysis additions as reconstructed work and records that the reported original-master and independent-build commits were not accessible at the time of that report.
- **Historical source counterpart:** `jurreaumax1354/max-portal@1b585dd1b66d4042fe8a664e65dc8569097c801d` is a separate repository and revision. It contains the same twelve-entry `archetypes.ts` blob (`8d99a93e4a0d2576f7092ac04bf4331a02deaa3e`) and matching Battle Studio source family. The identical blob proves file-content equality, not which repository/task originated it or the exact transfer history.
- The `archetypes.ts` blob `8d99a93e4a0d2576f7092ac04bf4331a02deaa3e` defines twelve entries in both repositories. Its paired `development.ts` maps twelve heuristic move-pattern lenses to those entries. This confirms the implemented twelve-entry catalogue, not the original eight; the current target UI explicitly labels the lenses as hypotheses with unverified canonical origin.
- Direct inspection of the target confirms `apps/marketplace/src/chess/MaxChess.tsx` imports `BattleStudio`, and `BattleStudio.tsx` imports the archetype catalogue, `BattleTimeline`, `development`, `temporal`, `events`, `battle`, `RenderDesk` and `Competitive`. Therefore Battle Studio is integrated at source level in the target. Its complete runtime behaviour and release acceptance remain unverified. The target architecture keeps chess.js authoritative for moves/game status/PGN and explicitly says no MAX-CORE, BEEMAX or ICV integration is involved.


## 3. Source-backed feature register

| Feature | Evidence found | Current disposition | Remaining work |
|---|---|---|---|
| 3D chess board | Target baseline `openportalmax1/max-portal1@84cfe903`: `apps/marketplace/src/chess/ChessScene.tsx` and `MaxChess.tsx` contain a Three.js scene, 3D-first default view and fallback path. Battle Studio's optional replay board also uses `ChessScene`. | IMPLEMENTED — SOURCE VERIFIED in target; physical hardware acceptance BLOCKED. | Reproduce on physical desktop and mobile devices; verify WebGL2, camera, touch/orientation, performance, accessibility, context-loss and recovery. Qualify full immersive environment, not merely a 3D board.
| Chess rules / local play | `localGame.ts`, `MaxChess.tsx`, `chess.js` integration and `chessRules.test.ts`. | IMPLEMENTED — SOURCE VERIFIED for local rules path. | Full rules/regression qualification and authority boundary for online/multiplayer play. |
| Proprietary MAX-CHESS engine | Target `localGame.ts` uses `chess.js` and explicitly states the proprietary MAX engine is not connected to that local play path. Root package `MAX-CHESS-WP001-Core-Engine/` contains a candidate adapter around `chess.js`; its README says integration is unverified and explicitly excludes engine evaluation, MAX-FLOW, archetypes and QGA. | PROPRIETARY MAX ENGINE: NOT RECOVERED / NOT CONNECTED. WP001 rules-adapter candidate: SOURCE VERIFIED, integration UNVERIFIED. | Recover canonical engine source and interface; separate rules authority, search, evaluation, engine adapters and MAX-QGA. Qualify the adapter independently and add reproducible engine-strength, tactical, positional, performance and regression evidence.
| Doctrine demo selector / pressure telemetry | Target `maxChessDoctrine.ts` contains deterministic heuristic telemetry and a bounded demo move selector; its own source labels the selector a demo, not a chess engine. | IMPLEMENTED — SOURCE VERIFIED as a demo/heuristic only. | Preserve separately from the proprietary engine. Do not market as MAX engine, Stockfish-equivalent analysis, best-move search or validated strength. |
| MAX-QGA | Owner-provided Library record `Pasted text(1).txt` (retrieved 2027-01-01; 11,263 bytes) contains the MAX-QGA Archive Production Package Execution text, including metadata `PROJECT_MC-001_MAXQGA`, V1.0, `REV_20261016_01`, archive name `MAXQGA_ARCHIVEPACKAGE_V1_20261016.tar`, 17-node manifest, and certification text dated 2026-10-16. The manifest explicitly marks nodes 10 (validation database) and 11 (test results) as pending data; publication is not ready. The record reports 500-game self-play, MX-EV-005, 250-game human distortion study, FEN registry and Stage 3.5 canon as outstanding/future work. | OWNER-PROVIDED ARCHIVE MANIFEST/CERTIFICATION TRANSCRIPTION RECOVERED in Library; physical TAR bytes, per-node files and cryptographic digests NOT VERIFIED. Empirical engine validation remains BLOCKED. | Recover the physical TAR and 17 node files; verify file inventory and SHA-256 digests against the manifest. The listed validation protocols are traceable to the owner-provided Library transcription only; no transcription digest or physical archive section locator was supplied. Treat them as reported outstanding/proposed qualification work pending reconciliation with the physical archive. They are not completed evidence. Do not equate archive integrity or legal-move checks with tactical strength or playing performance. |
| Original eight archetypes / current twelve-entry catalogue | Target `openportalmax1/max-portal1@84cfe903` contains `apps/marketplace/src/chess/archetypes.ts` (blob `8d99a93e4a0d2576f7092ac04bf4331a02deaa3e`), with twelve editorial entries; the same blob exists in the separate historical repository. `BattleStudio.tsx` imports and renders the catalogue. `MAX-CHESS-ANALYSIS.md` classifies the analysis additions as reconstructed work. | TWELVE-ENTRY CATALOGUE: IMPLEMENTED — SOURCE VERIFIED, RECONSTRUCTED GENERATION. ORIGINAL EIGHT: NOT RECOVERED. The current twelve are explicitly described in the UI as hypotheses whose account-held origin/canonical status is unverified. | Recover exact original eight names, definitions, identity, behaviours, interactions and source lineage from original task exports, repositories, archives and authorized Gemini/Copilot exports. Preserve the existing twelve-entry catalogue as its own generation; do not rename, delete or substitute it. |
| Battle Studio / replay | Target `apps/marketplace/src/chess/MaxChess.tsx` imports `BattleStudio`; `BattleStudio.tsx` renders replay controls, move facts, piece career, pressure changes, optional 3D replay board, comparison lenses and `BattleTimeline`. `MAX-CHESS-ANALYSIS.md` labels the analysis additions as reconstructed work; matching source exists in the separate historical repository. | IMPLEMENTED — SOURCE VERIFIED, RECONSTRUCTED GENERATION and integrated at source level in target; runtime and product acceptance NOT VERIFIED. | Reproduce play/replay/seek/return-to-live flows, frame consistency, replay isolation, native 3D board behaviour, responsive UI and accessibility. Keep facts, calculations, hypotheses and narrative distinct. |
| Commentary | Target `BattleTimeline.tsx`, `RenderDesk.tsx`, `events.ts`, `ReplayFacts.tsx` and `EvidenceLedger.tsx` provide move-linked facts, material/pressure calculations, heuristic phase captions, candidate explanations and counterevidence. `events.ts` distinguishes fact, calculation, candidate, experimental and narrative observations. | PARTIAL COMMENTARY: IMPLEMENTED — SOURCE VERIFIED in target; original full commentary system NOT RECOVERED. | Recover original commentary model, voice, depth and interaction patterns. Qualify source-linked claims against legal board state and a validated engine; label heuristic commentary and uncertainty rather than presenting it as an engine verdict. |
| Game flow / momentum / rhythm | Target `development.ts`, `temporal.ts`, `BattleTimeline.tsx` and `battle.ts` calculate weighted-pressure volatility, reversals, pivots, temporal windows, piece-role changes and early/late lens frequencies. No formal named flow-state model is evidenced in the inspected source. | PARTIAL heuristic temporal/game-flow signals: IMPLEMENTED — SOURCE VERIFIED. Original flow-state specification NOT RECOVERED; runtime acceptance NOT VERIFIED. | Recover the original flow-state specification. Validate initiative, tension, momentum, transition and rhythm separately from pressure heuristics; do not infer a player's psychological state from board telemetry. |
| Interplay / plans and counterplans | Target `events.ts`, `careers.ts`, `Competitive.tsx`, `development.ts` and `BattleTimeline.tsx` expose attacks, defenders, challengers, piece lineage, role changes, pressure shifts, tactical candidates and counterevidence. | PARTIAL observable interactions and heuristic candidates: IMPLEMENTED — SOURCE VERIFIED. Full original plans/counterplans model NOT RECOVERED. | Recover original interplay model. Qualify explicit plans, counterplans, threat-response chains, positional pressure, initiative transfers and multi-ply alternatives against legal lines and engine evidence. |
| Hidden strategic layers | Target `events.ts` separates fact, calculation, candidate, experimental and narrative observations; `development.ts` and related analysis calculate material, attack geometry, piece roles, king-ring danger and phase/pivot heuristics. | PARTIAL positional/analytical layers: IMPLEMENTED — SOURCE VERIFIED. Full original hidden-layer taxonomy NOT RECOVERED. | Recover original strategic/psychological/positional taxonomy. Separate objective facts from inferred intent and narrative; attach evidence, counterevidence, confidence and alternatives. No unvalidated player profiling. |
| Academy / training | `AcademyDrill.tsx`, `academyLessons.ts`, `practice.ts`, `practiceRequest.ts`. | IMPLEMENTED — SOURCE VERIFIED in parts; outcomes and curriculum completeness not accepted. | Audit original curriculum and MAX-QGA integration; qualify drills, adaptive progression, feedback and learning claims. |
| Arena / tournaments / competitive | `Tournament.tsx`, `Competitive.tsx`, `match.ts`, chess routes and local match code. | IMPLEMENTED — SOURCE VERIFIED in parts; global multiplayer and tournament operations not accepted. | Verify customer identity, matchmaking, multiplayer authority, reconnect, tournament lifecycle, integrity, moderation and durable results. |
| Customer BEEMAX | Existing staff Portal companion rail/HUD and staff-only chat endpoint are documented in WP015.11. MAX-CHESS is not registered in the current workspace resolver/context map; the customer Arena is separate. | CUSTOMER INTEGRATION NOT VERIFIED. | Connect natural-language BEEMAX across customer MAX-CHESS routes using authorized game context, privacy boundaries and continuity tests. No module names, commands or special syntax for users. |
| Realistic geospatial globe | WP015.11B audit inspected SVG/plaza/island/proof-world candidates and rejected them as substitutes. | ORIGINAL GLOBE NOT YET RECOVERED. | Continue searching canonical MAX-GEOS/Planetary source, archives and original assets; no decorative substitute. |
| Identity, data and commercial release | WP015 qualification plan records open identity, Worker/D1, staging, hardware and review evidence gates. | BLOCKED / NOT ACCEPTED. | Isolated staging target, identity/guest authorization, data boundaries, rollback and customer/payment qualification under separately approved scope. |

## 4. Archetype lineage finding

The twelve-entry catalogue and Battle Studio are present in the inspected target baseline `openportalmax1/max-portal1@84cfe903`, not merely in the separate historical repository. The target's own `MAX-CHESS-ANALYSIS.md` identifies the analysis additions as reconstructed work. The original eight remain unrecovered. The catalogue's UI itself states that the entries are hypotheses and that account-held origin/canonical status has not been verified.

The inspected file contains:
1. Drunkin Tiger
2. Proud Monkey
3. Iron Elephant
4. Glass Falcon
5. Serpent River
6. Blazing Stallion
7. Shadow Panther
8. Stone Tortoise
9. Thunder Rhino
10. Wind Sparrow
11. Night Wolf
12. Golden Dragon

The twelve-entry catalogue blob is identical in the target and historical repository. It includes editorial movement descriptions, pressure interpretations, possible transformations, evidence prompts and challenge questions. The target's paired `development.ts` maps twelve heuristic move-pattern lenses to these entries, and the target `BattleStudio.tsx` renders them. The UI describes them as hypotheses and says account-held origin/canonical status has not been verified. These are implemented reconstructed-generation features, not recovered original eight archetypes.

**Decision:** preserve this catalogue as its own generation and provenance. Do not call these the original eight. The original eight remain a recovery item. If original materials cannot be located, a separately labelled reconstruction requires explicit owner review before replacing or extending the current catalogue.

## 4A. Detailed source audit — Battle Studio and the twelve-entry catalogue

The historical source counterpart at `jurreaumax1354/max-portal@1b585dd1b66d4042fe8a664e65dc8569097c801d` was inspected directly at file level:

| Artifact | Immutable blob | Verified content / boundary |
|---|---|---|
| `apps/marketplace/src/chess/archetypes.ts` | `8d99a93e4a0d2576f7092ac04bf4331a02deaa3e` | Twelve named editorial lenses, each with movement geometry, pressure description, signature/tradeoff, possible transformation and evidence prompt; separate challenge questions for each. |
| `BattleStudio.tsx` | `5a21c016ce5f266d6ab1bd53590fed1f093220c0` | Arena/showcase replay, independent showcase cursor, optional read-only 3D replay board, facts, weighted attack-pressure map, lens comparison, piece-career timeline, RenderDesk and Competitive panels. |
| `development.ts` | `53c9a918b21fa30f9a380613e5279ef465c863d9` | Rebuilds from canonical SAN with chess.js; maps twelve heuristic lenses to the catalogue; computes side-specific move-pattern rates and one-ply practice alternatives. |
| `events.ts` | `854cf36cdd2a0e00ab5c2e8836bfbae5c626b2db` | Declares fact, calculation, candidate, experimental and narrative in the observation type union; the inspected `buildEvents` producer emits fact/calculation and conditional candidate/experimental observations, but does not emit narrative observations. Counterevidence is attached to candidate/experimental entries, not uniformly to every class. |
| `battle.ts` | `fc1da7a6e0577fa7705780c0172b70eeaf28b86d` | Derives weighted attack-pressure shifts, tracks piece lineage, and defines a curated Drunkin Tiger vs Proud Monkey synthetic showcase. |
| `docs/architecture/MAX-CHESS-BATTLE-STUDIO.md` | `024952ec43139930e8e4b95d5852ceba4605aefb` | Documents one replay position shared across Arena, pressure, commentary and highlights; explicitly limits pressure to attack geometry and archetypes to editorial hypotheses. |
| `docs/architecture/MAX-CHESS-ANALYSIS.md` | `505789449affc082eae8265824cbc21a0b10e1f5` | Documents the analysis schema, evidence classes, heuristic structural phase and reconstructed lineage; explicitly states no accessible original build for `79ebe7a` or `64cea07`. |

The twelve labels and their current editorial identities are:
1. **Drunkin Tiger** — short diagonal entries and abrupt central strikes.
2. **Proud Monkey** — knight jumps and repeated pivots.
3. **Iron Elephant** — long files and connected ranks.
4. **Glass Falcon** — open diagonals and distant crossings.
5. **Serpent River** — pawn chains and staggered lateral turns.
6. **Blazing Stallion** — forward knight jumps into contested zones.
7. **Shadow Panther** — quiet turns into diagonals behind cover.
8. **Stone Tortoise** — compact adjacent squares around defenders.
9. **Thunder Rhino** — straight files opened by pawn breaks.
10. **Wind Sparrow** — short pivots across both wings.
11. **Night Wolf** — coordinated attacks on nearby squares.
12. **Golden Dragon** — long diagonals converging with open files.

These names/descriptions are transcribed from the inspected twelve-entry source, not offered as the original eight. The file's challenge prompts explicitly ask for alternative explanations; the UI says lenses may overlap or be ruled out and that no lens classifies a player. The synthetic Tiger-versus-Monkey line is a demonstration, not a canonical historical match or validated player archetype.

The Battle Studio architecture says chess.js remains authoritative for moves, game status and PGN; the pressure model is not a mobility map, material score, skill assessment or evaluation. The analysis contract describes attack geometry and piece roles, not engine search. The structural phase is heuristic. These limitations are part of the recovered source contract and must be retained in future UI, APIs and marketing claims.

**Test-source leads (not executed in this audit):**
- `tests/playwright/marketplace/max-chess-studio.spec.ts` covers replay controls, Tiger-vs-Monkey showcase and archetype selection.
- `tests/playwright/marketplace/max-chess-journey.spec.ts` covers review-side lens match rates, challenge interpretation and one-ply practice.
- `tests/playwright/marketplace/max-chess-programme.spec.ts` covers evidence-layer selection and preservation of the underlying history.
- `docs/architecture/MAX-CHESS-ANALYSIS.md` gives local test/build/Playwright reproduction instructions, but those commands have not been run in this continuation.

This file-level inspection improves the implementation map; it does not resolve source custody for the original master bundle, prove that these reconstructed files are original, or establish runtime, hardware or release acceptance.

## 5. Commentary, flow and hidden-layer integrity

The target's reconstructed Battle Studio implementation (also present in the historical source counterpart) declares these observation kinds in its type contract, but the inspected `buildEvents` producer currently emits only:
- facts derived from legal move replay and recorded positions;
- calculations such as material, weighted attack pressure and king-ring danger;
- conditional candidate tactical interpretations with counterevidence;
- conditional experimental pattern matches.

Although `narrative` is present in the `Observation.kind` type union, `buildEvents` does not currently emit narrative observations. Narrative captions elsewhere in the UI must not be mistaken for emitted narrative-ledger records. Counterevidence is attached to candidate/experimental entries, not every observation class.

This is a useful foundation. It is not equivalent to the complete original MAX-CHESS commentary and hidden-layer system.

The next implementation must preserve the distinction between:
- **board state:** legally verified positions and moves;
- **objective analysis:** material, attacks, defenders, legal moves and engine output;
- **strategic hypotheses:** plans, counterplans, positional pressure and likely continuations;
- **game-flow interpretation:** initiative, momentum, rhythm and turning points;
- **human interpretation:** commentary, emotional/psychological hypotheses and narrative.

Psychological or intent-related interpretations must remain hypotheses with counterevidence, not facts about a player. No personality or mental-state classification is accepted from move-pattern counts alone.

## 6. Recovery priorities

1. Recover original eight archetypes and the original commentary / flow / interplay / hidden-layer definitions from the first MAX-CHESS generation. Search source repositories, branch history, bundles, design documents and Gemini exports. Preserve exact provenance.
2. Recover and qualify the canonical proprietary engine and its boundary with chess.js rules and MAX-QGA.
3. Complete MAX-QGA archive verification and empirical validation plan without overstating current research.
4. Extend and qualify the Battle Studio pipeline already integrated in the target, adding only recovered or separately labelled reconstructed features, with source-linked evidence and clearly marked heuristic/experimental content.
5. Qualify the 3D-first immersive experience on physical devices.
6. Connect customer-facing BEEMAX continuity and the full Arena → Game completion → Review → MAX-QGA → Academy journey.
7. Close identity, multiplayer, security, staging, commercial and release gates.

## 7. Release acceptance

Public MAX-CHESS R1 release gates remain governed by WP015 and its approved scope. This broader recovery register does not silently amend that release scope. Features not included in R1 must not be advertised as available.

The complete MAX-CHESS recovery and tester-candidate scope remains broader and includes the original eight archetypes, commentary, game-flow, interplay, hidden layers, MAX-QGA and immersive 3D. These must be recovered and implemented or explicitly labelled NOT RECOVERED / RECONSTRUCTED in the tester candidate; they must not be passed off as operational originals. Any change to public R1 gate scope requires an explicit WP015 disposition.

No production deployment, database migration, PR merge or live-money operation is authorized by this register.

## 8. Immediate next work package

**WP015.13 — Original Eight Archetypes and MAX-CHESS Intelligence Recovery**

**Objective:** recover the exact original eight archetypes and the first-generation commentary, game-flow, interplay and hidden-layer specifications.

**Immediate deliverable:** immutable source/evidence inventory, exact original definitions where found, and a gap-by-gap implementation map that keeps original, reconstructed and operationally verified work separate.


## 9. Cross-generation recovery records and search limits

Earlier project notes refer to two WP012 documents:
- `docs/recovery/WP012-R7-BEEMAX-GEMINI-RECOVERY-INVENTORY.md`;
- `docs/recovery/WP012-R7C-MAX-QGA-COMPLETE-DISTRIBUTION-AND-CHESS-ENGINE-RECOVERY-PROMPT.md`.

Those two document paths were not retrievable from the inspected `openportalmax1/max-portal1` default branch, and indexed GitHub/Library searches did not return their contents. Their existence and contents in another repository, branch or archive remain unverified here. Separately, the root-level `MAX-CHESS-WP001-Core-Engine/` package IS present in the target. Its README describes a candidate adapter around `chess.js`; it says integration is unverified and explicitly excludes engine evaluation, MAX-FLOW, archetypes and QGA. It is not evidence of the proprietary MAX engine.

The conversation-history and Library searches returned no exact user-authored list or definitions for the original eight archetypes, and no complete first-generation commentary, flow-state, interplay or hidden-layer specification. They confirmed the requirement and the prohibition against substituting the later twelve-entry catalogue, but not the missing content itself.

The MAX-QGA Archive Production Package Execution record has been retrieved from the user's Library as `Pasted text(1).txt` (11,263 bytes; Library reference `turn297file1`). It contains owner-provided metadata, a 17-node manifest and certification transcription, including validation nodes 10 and 11 marked pending and listed outstanding validation work. The record is a transcription, not the physical `MAXQGA_ARCHIVEPACKAGE_V1_20261016.tar`. No content digest for the Library transcription or byte-level archive-section locator is available in the retrieved record, so the listed protocols are traceable only as owner-provided reported outstanding work; treat them as proposed qualification work until reconciled against the physical archive and its manifest. The TAR bytes, all 17 physical node files, per-node digests, full book/manuscript, populated FEN registry and empirical run logs remain unverified.

## 10. Source retrieval dependency

The exact original eight archetypes and first-generation MAX-CHESS intelligence model remain **NOT RECOVERED**. Continue searching accessible repositories, historical branches, forks, bundles, release packages, project Library files and authorized Gemini/Copilot exports. Preserve immutable revisions and artifact digests when located.

If the original materials are not present in accessible sources, request the relevant authorized export or one concrete archive/repository pointer before reconstructing. Do not ask for passwords, authentication codes or API tokens. Any reconstruction must have separate provenance and must not be labelled recovered original.


## 11. Historical Chess recovery task chain

The historical recovery registers in the separate repository `jurreaumax1354/max-portal@1b585dd1b66d4042fe8a664e65dc8569097c801d` identify concrete source-custody leads. They are not proof that the referenced bundles are currently accessible:

| Stream | Historical task / identifier | Reported output | Current recovery disposition |
|---|---|---|---|
| Original master | Code task `cc75706a-5191-414a-b77c-fea8e34b23a8`; reported commit `79ebe7ab6dccfa73bd68fe04e1abfb3cdf7032d7` | `outputs/master/max-chess.bundle`, `outputs/master/verification.md`, `outputs/master/evidence.zip` | ACCESS BLOCKED in the recovery reports. The current GitHub commit lookup for the reported full SHA returns 422; the task's delivery failed without a publication receipt. Request the original task export and exact bundle bytes. |
| Independent reconstruction | Referenced by task `4d98d6d7-48b8-4679-9b71-dbe9f92bad00`; reported commit `64cea07f470ad8c7372bcbfc63bcbaa687ee2ddf` | Original task and bundle path not identified | MISSING OBJECT / CUSTODIAN UNKNOWN. A comparison task is not the original independent source. |
| Integrated reconstruction | Code task `4d98d6d7-48b8-4679-9b71-dbe9f92bad00`; reported identifier `541d0f0` | `outputs/max-chess-vision.bundle`, `outputs/max-chess-evidence.zip` | ACCESS BLOCKED. Only an abbreviated commit was recorded; request full SHA, bundle, evidence and exact base/tree. |
| Product finalisation | Code task `3421c6b4-bd2e-48da-be3b-bc5d9118ffca`; reported commit `96f98fca36915db0debbbb14bf06caf3845bd724` | `outputs/final/MAX-CHESS-FINAL.bundle`, `outputs/WP-MC-FINAL-001.zip`, `outputs/final-downloads.sha256`, predecessor `outputs/product/MAX-CHESS.bundle` | ACCESS BLOCKED. Recovery report records historical formal acceptance as 0/4. Obtain final and predecessor exports plus verification evidence; do not treat the report as release acceptance today. |
| Acceptance investigation | Task `6764de0a-143f-450b-b4b3-90d76422937d`; commit `43612186944bf4475901b3b80b85197fd8e695a5` | `recovery-bundles/chess-acceptance-investigation.bundle` | RECOVERED AND VERIFIED as a separate documentation-only investigation bundle. It changes `docs/architecture/MAX-CHESS-PHASE-2.md`; PR #35 and PR #40 are documentation/evidence follow-ups, not the missing original master or engine bundle. |

The Recovery 001/002 reports record a prerequisite for the original master as `69b3a6e7887295409012caa3a3f42f305cdad4`. Recovery 002 says it resolves in its isolated mirror; a fresh GitHub commit lookup through the currently connected account returned 422. Treat that discrepancy as unresolved and require the prerequisite object itself or a verifiable bundle before importing anything.

**Recovery action:** request the original task exports from the source task custodians. Do not reconstruct from commit labels, acceptance reports, PR documentation, or later Battle Studio code. Compare each restored bundle in a disposable repository, verify Git bundle integrity, full commit/tree ancestry and SHA-256, and preserve each generation separately.


## 12. Original task receipt evidence and reconstruction separation

The recovered `MAX-recovery-001/evidence/task-receipts.json` at `jurreaumax1354/max-portal@1b585dd1b66d4042fe8a664e65dc8569097c801d` contains partial output receipts for the relevant CodeRabbit tasks. These are task-reported statements preserved in the recovery evidence file; the linked output bundles themselves remain unavailable in the current connected workspace.

- **Original master task `cc75706a-5191-414a-b77c-fea8e34b23a8`, message sequence 918 (2026-12-13):** reports nine local implementation tracks integrated and committed, a clean working tree, a bundle preserving Sprint 4–6 history, and desktop/mobile Battle Studio screenshots. It reports 0/4 formal Phase 2 gates closed. The named integration branch was `coderabbit/competitive-battle-intelligence/cc75706a`; that branch is not currently advertised by the repository. The task says the bundle requires a `69b3a6e` main baseline. The bundle, verification report and evidence ZIP have not been transferred.
- **Integrated reconstruction/reconciliation task `4d98d6d7-48b8-4679-9b71-dbe9f92bad00`, message sequence 506 (2026-12-14):** reports a ten-track integrated reconstruction, four implementation commits, final local identifier `541d0f0`, a 38-file delivery report, evaluation dataset/results, a 75-position reviewer packet, human coverage ledger and Battle Studio desktop/mobile screenshots. The recovery register records the associated bundle as access-blocked and the full commit as unavailable through GitHub lookup. This is a distinct integrated reconstruction, not the independent-build candidate and not proof of equivalence to the original master. The separate independent-build candidate is recorded as commit `64cea07f470ad8c7372bcbfc63bcbaa687ee2ddf`; its task/export provenance remains incomplete.
- **Finalisation task `3421c6b4-bd2e-48da-be3b-bc5d9118ffca`, message sequences 533 and 773:** reports a separate local implementation at `83878f1a940789c306df338beb327396e73e975f` and a later final bundle/identifier `96f98fca36915db0debbbb14bf06caf3845bd724`. It explicitly says the unavailable original master and independent reconstruction could not be recovered and that its implementation was reconstructed from verified remote `main`; it makes no equivalence claim. Formal Phase 2 acceptance remains 0/4 in those receipts.

**Interpretation:** the active target's current Battle Studio and twelve-entry catalogue are real source implementation, but the original-master task, independent reconstruction and finalisation exports represent distinct historical streams. The receipts provide useful architecture/evidence leads, not source bytes or proof of current runtime quality. Do not collapse these lineages or treat historical build/test claims as current acceptance.


## 13. Additional MAX-QGA source candidate recovered from a separate repository

A further source candidate was located in the connected GitHub account during this audit:

- Repository/revision: `max-space3T/Planetary-max@97b42210d5650ad311b560f8154f813f7cfd6c1b`.
- `src/modules/chess/maxChessEngine.ts` (blob `b1a0f1c5debb89ad4a2840cedb2ee7adc9818799`) defines `MaxChessEngine.evaluatePosition`. Its own docstring states that it evaluates supplied inputs and does not run a search or verify a FEN. It accepts a caller-supplied centipawn score, caller-supplied candidate moves (or six placeholder names), a node ID and options; it computes a distortion/practical-edge estimate. It is not a self-contained chess search engine and does not establish MAX-CHESS engine strength.
- `src/modules/chess/maxqgaRegistry.ts` (blob `63fa0f7e11f593a82e52866d5c73c4488d4e3a35`) defines registry `MAXQGA_FENREGISTRY_V1_20261016`, expects 18 anchors, and contains only five supplied FEN anchors, MX-EV-001 through MX-EV-005.
- `src/modules/chess/maxqgaSweep.ts` (blob `e981b46ad44e59bf6b1e88e30d335350d7a47ef8`) records a user-supplied depth-50 summary (79.1 average stability, 2.8% refutation rate and five node verdicts). Its own source comment says underlying search logs have not been verified.
- `docs/MAX-QGA-GOVERNANCE.md` (blob `64463cd85e2376be8ca3c098ec78514b090f8a2f`) explicitly says the 500-game self-play and depth-50 metrics are supplied observations, not games or searches run by that application; only five of the expected 18 registry anchors are available; individual self-play records, underlying sweep logs and sign-off evidence are missing. It also documents that the practical-edge estimator does not perform the claimed depth search, and that two stored distortion weights do not participate in the current calculation.
- `src/modules/chess/distortionMetrics.ts` (blob `8a85015ebb9051b69a3af6956adf68ce96a40866`) stores four weights but the current formula uses only `gFileThrust` and `f5WedgeClamp`. Tension count is an input, not inferred from a verified board model.

**Disposition:** this is an additional, separately versioned MAX-QGA implementation/evidence candidate. It is not the physical 17-node archive, not proof of the missing proprietary MAX-CHESS engine, and not integrated into the active `openportalmax1/max-portal1` target. Preserve its repository, revision and lineage; assess compatibility before any reuse. Do not combine its reported metrics with independently verified engine results.

## 14. Expanded original-eight search result

The historical `jurreaumax1354/max-portal@1b585dd1b66d4042fe8a664e65dc8569097c801d` repository and the separately connected `openportalmax` GitHub account were searched for MAX-CHESS archetype, original-eight, MAX-FLOW, interplay and flow-state references. The returned chess-specific material points to the same twelve-entry experimental catalogue, its editorial Battle Studio UI, and the analysis/evidence-layer implementation. No exact original-eight definitions or first-generation MAX-CHESS interplay/hidden-layer specification was located in those indexed results.

This is a bounded search result, not proof that no original artifact exists in unindexed repositories, private archives, task exports or authorized Gemini/Copilot histories. The original eight remain **NOT RECOVERED**. The twelve-entry experimental catalogue remains a distinct reconstructed generation and must not be used as a substitute.
