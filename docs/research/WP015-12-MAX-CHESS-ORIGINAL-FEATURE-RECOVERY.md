# WP015.12 — MAX-CHESS Original Feature Recovery and Qualification Register

**Status:** SOURCE AUDIT / RECOVERY IN PROGRESS — NOT A RELEASE APPROVAL  
**Product:** MAX-CHESS R1 — Global Chess Platform: Foundational Release  
**Baseline:** `openportalmax1/max-portal1@e73836fa8880ac716a4470d54029dd8d0742f16d` (release qualification baseline)  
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

## 3. Source-backed feature register

| Feature | Evidence found | Current disposition | Remaining work |
|---|---|---|---|
| 3D chess board | `apps/marketplace/src/chess/ChessScene.tsx`; `MaxChess.tsx` defaults to 3D and exposes 2D separately. Three.js renderer, camera controls, piece geometry/materials and WebGL fallback exist. | IMPLEMENTED — SOURCE VERIFIED; hardware acceptance BLOCKED. | Reproduce on physical desktop and mobile devices; verify WebGL2, camera, touch/orientation, performance, accessibility, context-loss and recovery. Qualify full immersive environment, not merely a 3D board. |
| Chess rules / local play | `localGame.ts`, `MaxChess.tsx`, `chess.js` integration and `chessRules.test.ts`. | IMPLEMENTED — SOURCE VERIFIED for local rules path. | Full rules/regression qualification and authority boundary for online/multiplayer play. |
| Proprietary MAX-CHESS engine | `maxChessDoctrine.ts` includes material/pressure heuristics and a shallow minimax move selector capped at depth 3; `practice.ts` / `practice.worker.ts` provide local practice work. Existing analysis states the proprietary MAX engine is not connected to the local play path. | PARTIAL / RECONSTRUCTED; NOT a qualified full chess engine. | Recover canonical engine source and interface; separate rules authority, search, evaluation, engine adapters and MAX-QGA. Add reproducible engine-strength, tactical, positional, performance and regression evidence. |
| MAX-QGA | User-supplied archive: `PROJECT_MC-001_MAXQGA`, V1.0, 2026-10-16, Experimental Repertoire Framework; 17-node archive inventory; engine/database validation pending. | RECOVERED ARCHIVE SPECIFICATION; empirical engine validation BLOCKED. | Verify physical archive contents and digests; recover missing canonical data; populate FEN registry; run 500-game self-play matrix, MX-EV-005 stress test, 250-game human distortion study and canonical Stage 3.5 collection. Do not equate archive integrity or legal-move checks with playing strength. |
| Original eight archetypes | User's explicit original product requirement is eight archetypes. Current `apps/marketplace/src/chess/archetypes.ts` has twelve editorial entries. Its source history shows introduction in commit `83878f1a940789c306df338beb327396e73e975f`; the file itself says account-held origin and canonical status have not been verified. | ORIGINAL EIGHT: NOT RECOVERED. Current twelve: IMPLEMENTED — SOURCE VERIFIED as a later editorial catalogue, not canonical original. | Recover exact original eight names, definitions, identity, behaviours, interactions and source lineage from original repositories/archives and Gemini conversation exports. Keep the twelve-entry catalogue separate; do not rename, delete or substitute it. |
| Battle Studio / replay | `BattleStudio.tsx`, `BattleTimeline.tsx`, `battle.ts`; replay controls, move facts, piece career, pressure changes, 3D replay board, comparison lenses and temporal timeline. | IMPLEMENTED — SOURCE VERIFIED; some interpretations experimental. | Complete journey testing; connect all views to one validated game frame; preserve provenance and clearly separate facts, calculations, candidates and narrative. |
| Commentary | `BattleTimeline.tsx`, `RenderDesk.tsx`, `events.ts`, `ReplayFacts.tsx`, `EvidenceLedger.tsx`; move-linked descriptions, pressure deltas, heuristic phase captions, candidate explanations and counterevidence. | PARTIAL / RECONSTRUCTED descriptive commentary; original commentary system NOT RECOVERED. | Recover original commentary model, voice, layers and interaction patterns. Build richer contextual explanation from validated board state and engine lines; label uncertainty and avoid presenting heuristic captions as engine verdicts. |
| Game flow / momentum / rhythm | `development.ts`, `temporal.ts`, `director.ts`, `battle.ts`; pressure volatility, reversals, phase transitions, pivot heuristics, temporal windows and piece-role changes. | PARTIAL / RECONSTRUCTED heuristic game-flow signals. | Recover original flow-state specification. Define a validated state model for initiative, tension, momentum, transition and rhythm; calibrate against positions and expert review. Do not infer a player's psychological state from board telemetry. |
| Interplay / plans and counterplans | `events.ts`, `careers.ts`, `maxChessPressure.ts`, `maxChessDoctrine.ts`, `Competitive.tsx`; attacks, defenders, challengers, piece lineage, role changes, pressure shifts, tactical candidates and counterevidence. | PARTIAL — source implements observable interactions and heuristic candidates. | Recover original interplay model. Add explicit plans, counterplans, threat-response chains, positional pressure, initiative transfers and multi-ply alternatives, validated against legal lines and engine evidence. |
| Hidden strategic layers | Analysis event classes in `events.ts`: fact, calculation, candidate, experimental and narrative; material, attack geometry, roles, king-ring danger, pawn anchors and phase estimates. | PARTIAL — several underlying positional layers are represented; full original hidden-layer system NOT RECOVERED. | Recover original strategic/psychological/positional taxonomy. Separate objective position facts from inferred intent and narrative; attach evidence, counterevidence, confidence and alternative explanations. No unvalidated player profiling. |
| Academy / training | `AcademyDrill.tsx`, `academyLessons.ts`, `practice.ts`, `practiceRequest.ts`. | IMPLEMENTED — SOURCE VERIFIED in parts; outcomes and curriculum completeness not accepted. | Audit original curriculum and MAX-QGA integration; qualify drills, adaptive progression, feedback and learning claims. |
| Arena / tournaments / competitive | `Tournament.tsx`, `Competitive.tsx`, `match.ts`, chess routes and local match code. | IMPLEMENTED — SOURCE VERIFIED in parts; global multiplayer and tournament operations not accepted. | Verify customer identity, matchmaking, multiplayer authority, reconnect, tournament lifecycle, integrity, moderation and durable results. |
| Customer BEEMAX | Existing staff Portal companion rail/HUD and staff-only chat endpoint are documented in WP015.11. MAX-CHESS is not registered in the current workspace resolver/context map; the customer Arena is separate. | CUSTOMER INTEGRATION NOT VERIFIED. | Connect natural-language BEEMAX across customer MAX-CHESS routes using authorized game context, privacy boundaries and continuity tests. No module names, commands or special syntax for users. |
| Realistic geospatial globe | WP015.11B audit inspected SVG/plaza/island/proof-world candidates and rejected them as substitutes. | ORIGINAL GLOBE NOT YET RECOVERED. | Continue searching canonical MAX-GEOS/Planetary source, archives and original assets; no decorative substitute. |
| Identity, data and commercial release | WP015 qualification plan records open identity, Worker/D1, staging, hardware and review evidence gates. | BLOCKED / NOT ACCEPTED. | Isolated staging target, identity/guest authorization, data boundaries, rollback and customer/payment qualification under separately approved scope. |

## 4. Archetype lineage finding

The current repository's twelve-entry catalogue is not evidence of the original eight.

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

The catalogue includes editorial movement descriptions, pressure interpretations, possible transformations, evidence prompts and challenge questions. `development.ts` maps twelve heuristic move-pattern lenses to these entries. The source UI itself describes them as hypotheses and states that the account-held origin/canonical status has not been verified.

**Decision:** preserve this catalogue as its own generation and provenance. Do not call these the original eight. The original eight remain a recovery item. If original materials cannot be located, a separately labelled reconstruction requires explicit owner review before replacing or extending the current catalogue.

## 5. Commentary, flow and hidden-layer integrity

The current analysis pipeline already separates:
- facts derived from legal move replay and recorded positions;
- calculations such as material, weighted attack pressure and king-ring danger;
- candidate tactical interpretations with counterevidence;
- experimental pattern matches;
- narrative captions.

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
4. Extend the existing Battle Studio pipeline to expose the complete original analysis experience, with source-linked evidence and clearly marked heuristic/experimental content.
5. Qualify the 3D-first immersive experience on physical devices.
6. Connect customer-facing BEEMAX continuity and the full Arena → Game completion → Review → MAX-QGA → Academy journey.
7. Close identity, multiplayer, security, staging, commercial and release gates.

## 7. Release acceptance

MAX-CHESS R1 is not ready for public release until:
- every required original feature is either recovered and implemented or has an explicitly approved reconstruction disposition;
- engine and MAX-QGA claims match validated capability;
- the 3D-first experience passes real desktop/mobile hardware qualification;
- commentary, flow, interplay and hidden layers work from a common validated game state and preserve evidence/counterevidence;
- original eight archetypes are recovered or formally dispositioned without conflating them with the later twelve;
- customer BEEMAX, identity, multiplayer, data, security, staging and commercial journeys pass their acceptance tests;
- all applicable WP015 Q5+ gates have evidence and an authorized release decision.

No production deployment, database migration, PR merge or live-money operation is authorized by this register.

## 8. Immediate next work package

**WP015.13 — Original Eight Archetypes and MAX-CHESS Intelligence Recovery**

**Objective:** recover the exact original eight archetypes and the first-generation commentary, game-flow, interplay and hidden-layer specifications.

**Immediate deliverable:** immutable source/evidence inventory, exact original definitions where found, and a gap-by-gap implementation map that keeps original, reconstructed and operationally verified work separate.


## 9. Cross-generation recovery records consulted

The separate WP012-R7 Gemini recovery work is relevant to this feature recovery:

- `docs/recovery/WP012-R7-BEEMAX-GEMINI-RECOVERY-INVENTORY.md` records repository-side recovery as partial and explicitly states that the external Gemini archive remains outstanding. It does not contain the original eight archetype definitions.
- `docs/recovery/WP012-R7C-MAX-QGA-COMPLETE-DISTRIBUTION-AND-CHESS-ENGINE-RECOVERY-PROMPT.md` is the standing retrieval directive for the complete MAX-QGA corpus and every connected MAX-CHESS engine. It requires searching accessible Gemini/Copilot exports, all repositories/branches/forks, archives and connective works, preserving lineage and not redesigning before recovery. It is a prompt/directive, not evidence that the full corpus has already been retrieved.
- The WP001 Core Engine adapter package (`MAX-CHESS-WP001-Core-Engine/`) is an implementation candidate around `chess.js` for legal moves, validated move application, FEN/PGN, status and deterministic replay. Its README explicitly excludes engine evaluation, MAX-FLOW, archetypes and QGA experiments and says integration is not verified. It must not be represented as the proprietary MAX-CHESS intelligence engine.

These records reinforce the recovery boundary: the current local rules adapter, later heuristic analysis and MAX-QGA archive are distinct components. The original engine and original eight-archetype/flow/commentary corpus remain separate retrieval targets.

## 10. Source retrieval dependency

The repository-side Gemini recovery inventory says the external Gemini archive has not yet been exported or inspected. The next recovery step is to search accessible repository history and archives fully, then ingest the user's authorized Gemini export (Gemini Apps activity/Gems where available) if the original source is not present in those repositories. The user must not provide passwords, authentication codes or API tokens in chat.
