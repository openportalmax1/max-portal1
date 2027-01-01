# WP015.10.2 — MAX-CHESS CIEB Five-ICV Mission

**Status:** EXPERIMENTAL DESIGN / IMPLEMENTATION IN PROGRESS  
**Repository baseline:** `openportalmax1/max-portal1@84cfe903daf8fc238dc077580c93f3f229bd2aa9`  
**Branch:** `wp015-10-2/cieb-five-icv-prototype`

## 1. Mission

Produce a source-backed MAX-CHESS R1 architecture and qualification plan that identifies what can be activated, what remains blocked, and the smallest safe sequence to reach a premium 3D-first public chess release.

The mesh is evaluated as an orchestration architecture, not as five independent chat personas.

## 2. Five ICV lanes

| ICV | Required work | Required output |
|---|---|---|
| Architect | Map current MAX-CHESS source, components, interfaces, runtime boundaries and target architecture. | Architecture map, dependencies, critical path, integration decisions. |
| Researcher | Recover and verify repository evidence, prior decisions, MAX-QGA status, tests and product requirements. | Evidence ledger with paths/revisions, facts, assumptions and unknowns. |
| Market | Assess R1 customer, launchable offers, monetization dependencies and staged commercial path. | Sellable-now vs blocked offer map, customer journey and commercial assumptions. |
| Risk | Independently challenge architecture, security, deployment, 3D device, engine, finance and governance claims. | Threat/blocker register, failure modes, severity and mitigations. |
| Synthesiser | Reconcile lane outputs, expose disagreements and produce one traceable decision package. | Integrated recommendation, accepted evidence, conflicts and unresolved decisions. |

Each lane has its own identity, bounded remit, source context, execution budget, evidence requirements and audit trace. A lane must not silently assume another lane's authority.

## 3. Frozen mission context

Use the same source revision and task statement for all arms. Relevant known facts at the baseline:

- MAX-CHESS is a 3D-first immersive global chess platform and economic ecosystem; a 2D-only result is not product acceptance.
- A Three.js chess scene exists in `apps/marketplace/src/chess/ChessScene.tsx`; source existence is not physical desktop/mobile acceptance.
- `apps/marketplace/src/chess/localGame.ts` uses `chess.js` and explicitly notes the proprietary MAX-CHESS engine is not connected in that path.
- `apps/marketplace/src/chess/maxChessDoctrine.ts` contains heuristic doctrine/pressure logic; it is not a qualified chess engine or verified MAX-QGA integration.
- MAX-QGA V1.0 remains Tier C experimental framework pending empirical validation; its archive claims do not substitute for engine/database results.
- MAX-CHESS R1 release blockers include native WebGL2 desktop/mobile evidence, production identity/authorization acceptance, isolated Worker/D1 and rollback evidence where persistence is in scope, and review-timeout evidence or controlled replacement.
- Cloudflare target reconciliation is open: inspected new-account Worker `max-portal1` has not been mapped to the repository's root `wrangler.toml` target `max-portal` in a different legacy account. Do not infer candidate deployment.
- WP015.10 workforce register and CIEB protocol are qualification artifacts, not production activation.

## 4. First mission task

**CH-CIEB-01 — MAX-CHESS R1 Architecture and Activation Assessment**

Deliver:
1. source-backed architecture and component map;
2. R1 capability matrix: implemented, connected, runtime-verified, accepted, blocked;
3. 3D-first product qualification plan;
4. proprietary engine / MAX-QGA integration boundary and validation plan;
5. identity, multiplayer, deployment, payment and marketplace release gates;
6. commercial activation sequence that does not wait for full MAX VIRTUAL or MAX-QGA;
7. top risks, owners, dependencies and reversible next actions.

## 5. CIEB experiment arms

The first experiment compares:

- **Arm A — Generic-25:** 25 general-purpose agents; no identity-bound lane memory.
- **Arm B — Generic-100:** 100 general-purpose agents; scaling/coordination control, no identity-bound lane memory.
- **Arm C — Specialist-5:** five role-specialist agents with the same five remits, shared task brief and explicit handoffs, but no identity-bound ICV governance/memory.
- **Arm D — ICV-5:** the five governed ICV lanes above, identity-bound memory, provenance, permissions, parallel analysis and controlled synthesis.

All four arms receive the same task, frozen source snapshot, provider/model version, external-tool permissions, maximum token allowance and aggregate compute budget (proposed starting cap: 100 compute units per task-run). Agent count does not increase the budget. Randomize arm order and preserve raw traces.

## 6. Controlled run design

### Stage A — harness and scoring smoke test

- 10 matched MAX-CHESS tasks (one from each initial domain/category), one repetition per task per arm.
- Four arms produce 40 task-runs (10 × 1 × 4).
- Purpose: verify adapter correctness, trace completeness, budget accounting, scoring rubric and reproducibility. This stage is not sufficient for an architecture superiority claim.

### Stage B — confirmatory 100-task benchmark

- 100 frozen MAX-CHESS tasks: 10 task categories × 10 pre-registered variants.
- 3 repetitions per task per arm across four arms: 1,200 task-runs (100 × 3 × 4).
- Every arm receives the identical task instances and frozen source snapshot.
- Randomize arm order and blind output labels before independent scoring.
- Hold provider/model version, external-tool permissions, maximum token allowance and aggregate compute budget equal; proposed starting cap is 100 compute units per task-run. Report budget and actual consumption.
- No arm may access another arm's private output or run memory.
- Independent reviewers score quality, novelty, robustness, feasibility and emergence against predeclared rubrics.
- Record completion time, tokens, compute units, tool calls, messages/handoffs, duplicate work, unresolved conflicts, evidence coverage and recovery events.
- Preserve raw prompts, outputs, tool traces, scorer sheets and run metadata for reproducibility.

The first code deliverable is the five-lane orchestration contract and deterministic harness. It does not claim to instantiate five autonomous AI models. Real provider-backed trials begin only after handler wiring, policy tests, telemetry and budget enforcement pass.

## 7. CIEB v0.1 metric discipline

Quality, novelty, robustness, feasibility and emergence are independently scored 0–100. Feasibility is a separately reported gate, not a hidden multiplier.

For a provisional normalized BEQ:
`BEQ = (Q × N × R × E) / (C × T)`

where Q/N/R/E are scores divided by 100; C is actual compute divided by the fixed compute budget; T is elapsed time divided by the fixed time budget.

This provisional ratio is not a validated universal efficiency metric. Publish raw component scores and denominators alongside it. Do not compare BEQ values across tasks with different scoring rubrics or budgets without normalization and uncertainty analysis.

## 8. Acceptance gates

- Five distinct lane identities; no relabelling of the existing four project capability identities.
- Explicit lane input/output schemas and identity checks.
- Evidence references and assumptions separated.
- Permissioned memory; only the Synthesiser may aggregate cross-lane outputs.
- Parallel four-lane execution followed by synthesis.
- Token, compute, tool, time and handoff telemetry; missing telemetry means NOT MEASURED. The current harness aggregates handler-reported usage and flags overruns after execution; it does not yet enforce provider-side hard caps or cancel a running handler.
- Hard global/per-lane budget enforcement, timeout/cancellation and durable partial-failure semantics are required before live-provider experiments.
- Deterministic tests for routing, permissions, identity mismatch, missing lanes, budget exhaustion, duplicate work and trace integrity.
- Human Governor review before external action or release decisions.
- No production migration, deployment, payment or public release in this work package.

## 9. Scientific limits

The earlier Run 001 and Run 002 tables are illustrative model-generated scenarios. They are not observations, experiments or evidence that ICV mesh outperforms generic or specialist swarms. This package establishes a falsifiable experimental protocol; it does not pre-judge the result.
