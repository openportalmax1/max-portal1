# WP015.11 — BEEMAX Continuous Adaptive Experience (BCAE)

**Status:** Proposed integration and acceptance baseline; source audit performed against `main` at `84cfe903daf8fc238dc077580c93f3f229bd2aa9` on 2027-01-01.  
**Scope:** MAX-CHESS R1 first, with an architecture reusable across MAX VIRTUAL and all MAX// domains.  
**Change class:** Documentation and qualification baseline only. This document does not claim new runtime activation, does not change product code, and does not authorize merge, migration, deployment, or live operations.

## 1. Product requirement

BEEMAX is the continuous adaptive intelligence accompanying the user through the product. It is not merely a chatbot page, a static help widget, a navigation menu, or a collection of scripted prompts.

The user should experience one coherent environment:
- BEEMAX remains available as the user moves between pages, panels, game states and workflows.
- It understands the current workspace and relevant activity without requiring the user to restate context.
- It can offer a natural next step, explain why it is relevant, and move to the requested destination while preserving the user's place and work.
- It adapts depth, tone, timing and initiative to user intent, demonstrated familiarity and explicit interaction preferences.
- It does not interrupt play, analysis or concentration merely to demonstrate that it is active.
- The user remains in control: suggestions are distinguishable from actions; consequential actions require confirmation and the existing authorization/Governor controls.
- The experience should feel conversational and expressive, not repetitive, monotone, robotic or like a basic support bot.

This requirement is cross-cutting and must be qualified in the actual user interface. Backend code, a visual orb, a chat endpoint, or a route registry alone cannot pass it.

## 2. Source audit — recovered versus missing

### 2.1 Recovered source and behavior

| Capability | Source | Audit finding | Status |
|---|---|---|---|
| Persistent companion shell | `apps/pages/src/layouts/MainLayout.tsx` | MainLayout renders the BE-MAX companion rail alongside the route outlet. It derives workspace context from location and passes it to BemaxHud. The component is mounted under the shared layout and is not recreated for every route transition. | RECOVERED — staff portal shell |
| Companion visibility and expansion | `MainLayout.tsx`, `apps/pages/src/styles/portal-shell.css` | Desktop breakpoint, user hide/show, pinned intelligence view, expand/return behavior and scroll restoration exist. | RECOVERED — existing interaction model |
| Workspace context | `apps/pages/src/routes/workspace-context.ts` | Router derives workspace, role, domain and selected authorized project. Portable context is private by default; optional workspace-label sharing is supported. | PARTIAL — workspace/project only |
| Workspace resolution | `apps/pages/src/routes/workspaces.ts` | A registry maps a set of Portal workspaces to routes and role visibility. MAX-CHESS is not present in the workspace groups and `maxProjects` map. | GAP — MAX-CHESS context is not resolved by this mechanism |
| BEEMAX HUD | `apps/pages/src/components/bemax/BemaxHud.tsx` | Maintains conversation, messages, memories, loading/error state, tool status, and selected activity. It can parse navigation/simulation, project and research intents, and invoke bounded operations. | RECOVERED — staff-oriented HUD |
| Natural-language route intent | `apps/pages/src/bemax/routing/intent-parser.ts`, `portal-router.ts`, `registry.ts` | Intent parser and route registry support a bounded set of navigation destinations. Route transition response is currently a fixed acknowledgement such as “Opening …”, not an adaptive explanation or multi-step journey planner. | PARTIAL — bounded route commands |
| Conversation persistence | `apps/pages/src/api/bemax.ts`, `apps/worker/src/routes/bemax-console.ts`, `bemax-runtime.ts`, `apps/worker/src/bemax/conversation/*` | Owner-scoped conversations and messages, idempotent turn handling, recent history, and a configured provider route exist. | RECOVERED — authenticated staff conversations |
| Runtime reasoning | `apps/worker/src/bemax/runtime/engine.ts`, `reasoning/context-reasoner.ts`, `providers.ts` | Request-scoped reasoning uses retrieved memories, web sources and recent history through the configured inference provider. | PARTIAL — chat-turn reasoning, not full ambient accompaniment |
| Memory retrieval | `apps/worker/src/bemax/retrieval/*`, `memory-graph/*` | D1-backed owner-scoped memory retrieval and a separate graph model/retrieval prototype exist. | PARTIAL — retrieval exists; unified cross-domain context policy not established |
| Memory provenance | `apps/worker/src/bemax/memory-graph/graph.ts`, conversation turn persistence | Memory nodes can be owner-scoped and linked; conversation consolidation stores source lineage. | RECOVERED — specific memory paths |
| Memory graph reasoner | `apps/worker/src/bemax/orchestration/bemax-reasoner.ts` | Uses deterministic keyword retrieval over a supplied graph snapshot and sends selected nodes to an LLM provider. | PARTIAL — not shown as the live page companion path |
| Dedicated BEEMAX console | `apps/pages/src/pages/BEEMAXHome.tsx`, `BemaxConsole.tsx` | A separate intelligence workspace exists for operations, research, recommendations and governance references. | RECOVERED — separate workspace, not equivalent to continuous accompaniment |
| MAX-CHESS route | `apps/pages/src/main.tsx`, `apps/pages/src/pages/MaxChessDesk.tsx` | Portal route loads an authenticated staff inspection/replay desk; source explicitly labels it READ ONLY and links to an external Customer Arena. | RECOVERED — staff inspection route, not complete customer experience |
| MAX-CHESS-specific context | `workspace-context.ts`, `workspaces.ts`, `BemaxHud.tsx` | No MAX-CHESS workspace identity or structured game context is supplied by the shared companion context resolver. | GAP |
| User-facing authorization | `bemax-runtime.ts`, `access.ts`, `RolePolicy.ts` | Current chat API requires staff sign-in and denies Read Only role. | GAP for a general customer-facing test cohort; requires a deliberate customer identity/permission contract |

### 2.2 Important interpretation

The repository already contains a real BE-MAX side-rail and a conversation-backed assistant. This is valuable recovered work and must be extended rather than replaced.

However, the current implementation is primarily a staff Portal companion. The available source does **not** establish:
- that customer-facing MAX-CHESS users can use the same companion under a safe customer identity;
- that MAX-CHESS page and game state are captured and delivered to BEEMAX;
- that page transitions trigger contextual continuity or adaptive recommendations;
- that the companion can interpret chess moves, positions, engine assessments, QGA concepts, archetypes or game flow;
- that tone, verbosity, timing and initiative adapt to a user model or explicit preferences;
- that every route/panel in the MAX-CHESS Arena uses the shared companion shell;
- that a trained adaptive-learning model is connected. Adaptive learning remains a proposed capability until verified.

Do not mark any of these as implemented merely because the shared HUD, API or memory repository exists.

## 3. Page-to-page experience map — MAX-CHESS

The following is the required journey model. It is a target behavior specification, not a claim that each step is currently implemented.

| From | User/activity context to preserve | BEEMAX behavior | Natural destination |
|---|---|---|---|
| Home / dashboard | User identity, preferences, recent activity, active goals | Orient the user; resume a relevant unfinished activity or explain available pathways without forcing a tutorial. | Play, Academy, Arena, Research or personal workspace |
| Play / game lobby | Match intent, time control, opponent, game mode, accessibility settings | Help choose a mode or opponent; explain implications only when useful. | Live game |
| Live 3D game | Game ID, current position/FEN, move history, clock state, whose turn, game phase, user request, commentary preference | Stay quiet by default during concentration; provide user-requested move explanation or opt-in commentary. Never make a move or expose unverified engine advice as fact. | Post-game review or continue play |
| Game completion | Final result, PGN/move sequence, termination reason, key turning points | Recognise the completed game and offer a concise transition into reflection, with user control. | Review |
| Review / analysis | Position, move, engine version/depth, evaluation provenance, candidate lines, uncertainty | Explain critical moments in accessible language; separate engine evaluation from BEEMAX interpretation. | QGA, archetype or training |
| MAX-QGA | Opening phase, repertoire line, deviation, source status, validation tier | Relate the game to the recovered QGA framework; mark experimental hypotheses as experimental. | Repertoire study or Research |
| Eight archetypes | Exact recovered archetype identity and source definition, evidence from this game, confidence | Explain only archetypes supported by recovered definitions and observable evidence; do not invent labels or infer personality traits as facts. | Commentary / Academy |
| Commentary / flow-state | Move rhythm, initiative, momentum, phase transitions, strategic pressure and evidence | Provide contextual commentary on the game as an evolving interaction; distinguish observable board features from interpretive hypotheses. | Training / replay |
| Academy / training | Learning goals, demonstrated strengths/gaps, previous lessons, difficulty preference | Adapt lesson difficulty and explain why a drill is relevant; allow the user to reject or defer. | Practice / Play |
| Arena / tournament | Event, round, pairing, rules, clock, standings and eligibility | Surface relevant event information and next actions; never initiate paid entry or irreversible actions without explicit confirmation. | Game, review or personal dashboard |
| Studio / Research | User's saved studies, source provenance, hypotheses, QGA/archetype status | Preserve research lineage; support exploration without blending experimental claims into verified game facts. | Saved study, Academy or Play |
| Marketplace | Product/coach/course identity, entitlement, seller and transaction state | Explain relevant offerings; keep commercial prompts contextual and non-intrusive. | Product detail or return to activity |

### 3.1 Example of the intended continuous flow

After a completed game, BEEMAX should be able to say naturally, for example:

“Your game is finished. There are two positions worth revisiting. The first changed the balance of the game; the second is connected to the opening structure you were exploring. Would you like to review those positions, or go straight to the QGA study?”

If the user chooses review, the game ID, PGN, selected position and relevant context must follow them into Review. From there, the user should be able to open the corresponding QGA concept or Academy drill without re-explaining the game.

This is an illustrative interaction pattern, not a prewritten universal script. The actual wording should be generated from verified context and adapted to the user's preferences.

## 4. Required context contract

The companion needs a versioned, typed context envelope. It must be derived from authorized application state, not guessed from route text or supplied freely by a client.

Minimum fields:
- `schemaVersion`
- `actor`: authenticated identity, role/entitlements and privacy scope
- `workspace`: domain, page, panel and route identity
- `activity`: activity type, stable ID, lifecycle state and timestamp
- `game` (when applicable): game ID, PGN/FEN or position reference, move index, phase, clock state and result
- `analysis`: engine/provider name and version, depth/limits, score type, source revision and timestamp
- `learning`: selected goal, current lesson, progress and difficulty preference
- `research`: QGA/archetype/study references with provenance and validation status
- `interaction`: user intent, preferred depth, commentary mode, interruption level and explicit consent
- `continuity`: conversation ID, prior route, destination intent and resumable task reference
- `provenance`: source system, source IDs, freshness, confidence and expiry
- `permissions`: allowed read/action scopes and confirmation requirements

Context rules:
1. Server verifies actor, access and resource ownership before returning or acting on context.
2. Route parameters are navigation hints, not proof of authorization.
3. Share the minimum context necessary; private is the default.
4. Game positions, private messages, learning records and personal data are never exposed to another user or ICV by default.
5. Stale or missing context is explicitly marked; BEEMAX asks or retrieves rather than inventing.
6. Experimental QGA/archetype/flow interpretations retain their validation labels.
7. Context is refreshed at meaningful lifecycle transitions and invalidated on sign-out, revocation or expiry.
8. Every consequential tool action is separately authorized and, where required, confirmed.

## 5. Adaptive interaction model

BEEMAX should adapt along independent, inspectable dimensions:
- **Depth:** concise, guided, detailed or expert.
- **Initiative:** quiet, responsive or proactive-with-consent.
- **Timing:** during activity, at natural pauses, or after completion.
- **Language:** terminology and explanation calibrated to demonstrated familiarity and user preference.
- **Modality:** text first, with voice/spatial affordances only where implemented and supported.
- **Continuity:** resume active thread and relevant work without repeating context.
- **Uncertainty:** distinguish verified facts, engine outputs, interpretations, hypotheses and unknowns.

Rules:
- Do not infer a user's psychological state or skill level from a single move or interaction.
- Do not simulate empathy by repeatedly saying “I understand”; demonstrate attentiveness through relevant context and helpful timing.
- Do not turn every page change into a notification.
- Do not force a chat interaction where an unobtrusive inline explanation or no intervention is better.
- User preferences override adaptive defaults; provide clear pause, quiet, disable and reset controls.
- Adaptation must be explainable and reversible. It must not silently change permissions, difficulty, money settings or game actions.

## 6. Integration architecture

1. **MAX-CHESS UI shell:** shared companion host across the actual customer-facing routes and panels; maintain one actor-scoped session across route transitions.
2. **Context publisher:** each page publishes typed, authorized domain events and snapshots (game started, move committed, position selected, game ended, review opened, lesson completed, tournament round changed).
3. **Continuity coordinator:** resolves the current activity, prior activity, destination and relevant memory; prevents duplicate prompts and stale transitions.
4. **BEEMAX runtime:** receives the context envelope and user's intent; returns response, optional recommendation, confidence/provenance, and a proposed transition.
5. **MAX-LLM:** reasoning and orchestration; no direct authority to bypass domain permissions.
6. **MAX-DNN:** pattern/proposal adapter where implemented; all outputs remain proposals until verified.
7. **MAX Solver / chess rules / engine:** deterministic legality and mathematical verification; engine output is labelled with engine/version/limits.
8. **ICV:** identity-bound specialist execution with permissions, provenance, lease and Governor controls; specialist outputs return to BEEMAX for synthesis, not directly to user as unreviewed fact.
9. **Memory:** owner-scoped relational memory and event lineage; write only durable, useful facts with source provenance and retention rules.
10. **Navigation adapter:** resolves destination against route registry and role/entitlement policy; supports preview, confirm and execute separately.
11. **Telemetry:** records context freshness, transition success, user dismissal/acceptance, response latency, repetition and interruption rates without collecting unnecessary personal data.

The existing `MainLayout` / `BemaxHud` / `workspace-context` path is the starting point for the staff portal. Customer-facing MAX-CHESS integration requires a separate verified identity and route integration assessment; do not simply expose the staff-only endpoint.

## 7. Acceptance tests

All tests must be run against the actual integrated application, not only component mocks. Test desktop and mobile, direct URL entry, browser back/forward, reload, session expiry and role changes.

| ID | Acceptance criterion | Test / pass condition |
|---|---|---|
| BCAE-01 | Persistent presence | Navigate through every MAX-CHESS route/panel; companion remains available and does not reset the active conversation or activity context. |
| BCAE-02 | Context continuity | Start a game, select a position, open review and QGA study; the correct game/position/research reference follows without user re-entry. |
| BCAE-03 | Page awareness | Ask “What am I looking at?” on each page; response reflects the current authorized page and activity, not a generic welcome. |
| BCAE-04 | Natural transition | Complete a game; BEEMAX offers a relevant next step once, and accepted navigation opens the correct destination with state preserved. |
| BCAE-05 | User autonomy | Decline/dismiss a suggestion; no repeated nagging or forced navigation. Quiet/pause mode suppresses proactive prompts. |
| BCAE-06 | Adaptive depth | Same task with concise/guided/expert preference produces appropriately different explanation depth while preserving factual content. |
| BCAE-07 | Timing | No unsolicited commentary during active play when quiet mode is selected; opted-in commentary respects configured cadence. |
| BCAE-08 | Natural communication | Human evaluation across varied journeys finds responses contextual, non-repetitive, non-monotone and not dominated by canned phrases. |
| BCAE-09 | Cross-panel orchestration | A user-approved transition can open Review, QGA, Academy or Arena; destination receives only the required context. |
| BCAE-10 | Memory continuity | Relevant prior goal/preferences are retrieved across routes for the same actor; a second actor cannot retrieve them. |
| BCAE-11 | Provenance and uncertainty | Engine facts, source-backed QGA material, experimental hypotheses and BEEMAX interpretations are visibly distinguishable. |
| BCAE-12 | Permission boundaries | Unauthorized game/project IDs, cross-user context, expired sessions and revoked entitlements are denied server-side. |
| BCAE-13 | Consequential action safety | Tournament entry, purchases, account changes and game actions require explicit user confirmation and domain authorization. |
| BCAE-14 | Recovery | Provider timeout, network loss, route reload and context expiry preserve recoverable work and explain the actual state without claiming success. |
| BCAE-15 | Accessibility and responsive behavior | Keyboard, touch, screen-reader, reduced-motion and narrow-screen journeys work; companion never obscures critical board/clock controls. |
| BCAE-16 | Performance | Context updates do not block chess input/rendering; response and route-transition latency are measured against thresholds approved before testing. |
| BCAE-17 | Customer access | Authorized test users can use the companion through a customer-scoped identity path; no staff-token or Governor-only shortcut is used. |
| BCAE-18 | No false intelligence claims | Missing engine, archetype, QGA or game-state integrations are disclosed; no fabricated analysis or feature availability. |

Human experience scoring should include continuity, relevance, naturalness, timing, usefulness, autonomy and trust. Define rubrics and thresholds before scoring; do not claim a quality pass from developer intuition alone.

## 8. Implementation sequence

**BCAE-A — Route and identity foundation**
- Map every customer MAX-CHESS route and panel.
- Establish the authorized customer identity/entitlement contract.
- Add MAX-CHESS to workspace/domain context resolution without weakening staff route policy.
- Confirm a shared companion host can span the customer application.

**BCAE-B — Game context**
- Publish typed game lifecycle and position events.
- Bind game ID, PGN/FEN, selected ply, phase and clock state to the actor-scoped context.
- Ensure board interaction and clocks remain independent of BEEMAX latency.

**BCAE-C — Continuity and navigation**
- Preserve conversation and active task across route changes.
- Implement contextual transition proposals with destination previews and confirmation where appropriate.
- Replace generic “Opening …” acknowledgements with context-aware transition language, without making every transition conversational.

**BCAE-D — Adaptive interaction**
- Implement explicit user preferences for depth, initiative, commentary and quiet mode.
- Add policy-based adaptive defaults, explainability, reset and opt-out.
- Instrument repetition, interruption, dismissal and acceptance.

**BCAE-E — Chess intelligence adapters**
- Connect verified engine outputs and MAX-QGA source material with provenance.
- Recover the exact eight archetypes before exposing names/definitions; do not invent missing originals.
- Add commentary, flow-state and interplay interpretation as separately labelled capabilities, with experimental status until validated.

**BCAE-F — Qualification**
- Execute BCAE-01..18 on the controlled tester build.
- Capture reproducible traces, screenshots/video where appropriate, test identities, device/browser matrix, latency and human scoring.
- Release only the capabilities that pass; clearly label experimental and unavailable capabilities.

## 9. Release gates and non-goals

- A staff-only BEEMAX HUD does not qualify customer accompaniment.
- A chat panel alone does not qualify adaptive intelligence.
- Route navigation alone does not qualify continuous experience.
- A visual animation, orb or personality copy does not qualify naturalness.
- No production activation, D1 migration, customer-data sharing, payment action, merge or deployment is authorized by this WP.
- Do not claim consciousness, trained adaptive learning, human-like feelings, full autonomy or validated superior intelligence.
- Preserve existing source and original architecture. New work must be additive and traceable.
- The first controlled MAX-CHESS tester release must include an honest account of which BCAE capabilities are operational and which remain experimental or unavailable.

## 10. Immediate engineering priorities

1. Audit the customer Arena repository and route tree, not only the staff Portal.
2. Resolve the mismatch between the MAX-CHESS route and the current Portal workspace resolver.
3. Design the customer-safe identity/context envelope and event publisher.
4. Prototype the shared companion host using the existing BE-MAX rail concepts, preserving its conversation and memory work.
5. Add an end-to-end test: game → result → review → QGA study → Academy, with no repeated context.
6. Keep WP015.10.2 CIEB five-ICV prototype separate; it is not a substitute for the customer-facing BEEMAX experience.

**Next WP:** WP015.11A — MAX-CHESS Customer Route and Context Integration.  
**Objective:** Connect the recovered BEEMAX companion foundation to the actual customer-facing MAX-CHESS routes with secure, continuous game context.  
**Immediate deliverable:** Customer route inventory, identity/context contract implementation plan, and first end-to-end continuity test.
