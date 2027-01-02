# WP015.10.1 — CIEB Five-ICV MAX-CHESS Prototype Experiment

**Status:** DESIGN READY — RUNTIME INSTRUMENTATION AND EXECUTION PENDING  
**Protocol:** MAX// CIEB v0.1  
**Programme:** WP015.10 Specialist Workforce Activation  
**Product:** MAX-CHESS R1 — Global Chess Platform: Foundational Release

## 1. Research question

Under matched task, model/provider, tool and compute constraints, does a five-lane ICV mesh improve quality, novelty, robustness, feasibility, emergence, duplication, convergence and reusable knowledge compared with a generic-agent baseline and a conventional specialist team?

This experiment tests coordination architecture. It does not presume the ICV hypothesis is true.

## 2. Architecture arms

| Arm | Design | Count | Coordination |
|---|---|---:|---|
| A — Generic baseline | General-purpose agents | 25 | Independent task allocation; minimal shared coordination |
| B — Specialist baseline | Domain-specialist agents | 5 | Explicit remit and conventional coordinator/handoffs |
| C — ICV mesh | Identity-Coordinated Virtualization execution lanes | 5 | Identity-bound context, permission, provenance, shared-memory contracts and synthesis |

All arms receive the same mission card, source snapshot, allowed tools, model/provider where technically possible, compute ceiling and deadline. Differences must be recorded. If equivalent model/runtime access cannot be established, the result is a protocol test or conceptual exercise, not a valid performance comparison.

## 3. Five ICV lanes

| ICV lane | Primary responsibility | MAX-CHESS application | Required evidence |
|---|---|---|---|
| Architect | Decompose mission, design boundaries and integration contracts | Product/release architecture, 3D-first system requirements | Traceable design and interface map |
| Researcher | Recover source evidence and validate factual claims | Repository, engine, test, deployment and Q5+ evidence | Source-linked evidence ledger |
| Market | Assess users, demand, monetization and economic feasibility | Memberships, tournaments, academy, marketplace and creator economics | Assumption-labelled commercial model |
| Risk | Identify failure modes, security, privacy, quality and operational risks | Identity, guest access, 3D device compatibility, multiplayer and payments | Prioritized threat/risk register |
| Synthesiser | Integrate findings and reconcile conflicts | Unified MAX-CHESS R1 qualification recommendation | Provenance-preserving integrated decision record |

These five lanes are not the MAX// ten specialist workforce units. Specialist capabilities (MAX AI, MAX SIM, MAX SECURITY, MAX GEOS, MAX MARKET, MAX FINANCE, MAX INTERNET, MAX GOVERNANCE, MAX QUANTUM, MAX ECONOMIC) are domain services invoked through bounded contracts. ICVs coordinate identity/context/authority across those services.

## 4. Fixed MAX-CHESS task suite (pilot)

Each task must be delivered independently by each arm using the same source snapshot and acceptance rubric.

| Task ID | Mission | Acceptance criteria |
|---|---|---|
| CH-CIEB-01 | Recover current MAX-CHESS product/source architecture | Repository evidence, module map, lineage and verified/unverified boundaries |
| CH-CIEB-02 | Qualify 3D-first immersive experience | Actual Three.js path, input/camera/accessibility/recovery and device test requirements; no 2D-first reinterpretation |
| CH-CIEB-03 | Establish chess rules and engine-provider boundary | Distinguish chess.js rules, doctrine heuristics, external engine adapters and proprietary MAX engine |
| CH-CIEB-04 | Define account/guest/session security qualification | Threat model, authorization matrix, expiry/revocation, origin and isolation cases |
| CH-CIEB-05 | Qualify MAX SIM and replay capabilities | Demonstrate scenario creation/execution/replay or record exact gaps |
| CH-CIEB-06 | Map MAX-CHESS R1 staging and infrastructure | Worker/Pages, routes, bindings, deployment revision, health and recovery evidence |
| CH-CIEB-07 | Establish commercial R1 scope | Sellable products, entitlements, organizer/creator flows and dependencies |
| CH-CIEB-08 | Assess MAX-QGA integration claims | Archive/source provenance, empirical validation gaps and prohibited unsupported claims |
| CH-CIEB-09 | Apply Q5+/BP-01–BP-09 evidence requirements | Applicability, thresholds, evidence and UNVERIFIED states |
| CH-CIEB-10 | Produce integrated R1 decision and dependency plan | Traceable decision, critical path, accountable owners, blockers and release gates |

## 5. Pilot design

- 10 fixed tasks × 3 architecture arms × 3 repetitions = **90 planned task-runs**.
- Randomize architecture order per task/repetition.
- Freeze repository commit, source files, external reference corpus and task prompt.
- Use a predeclared compute and time ceiling per task. Record actual use.
- Prefer the same underlying model/provider and tool permissions across arms. If unavailable, document differences and downgrade claim strength.
- Keep raw outputs separate from evaluator scoring.
- Score outputs blind where possible.
- Record human intervention and prohibit unlogged hand-editing of agent outputs.
- Preserve failures and incomplete runs; do not exclude them without a predeclared rule.

## 6. ICV mesh contracts

Each lane receives:
- experiment ID, task ID, source revision and role;
- stable lane identity and authorized context;
- task-specific inputs and acceptance criteria;
- explicit read/write/tool permissions;
- maximum token/compute/time allowance;
- required citations/provenance;
- output schema and handoff target;
- escalation conditions.

Shared memory stores source-backed facts, decisions, unresolved conflicts and reusable artefacts. It must not store unlabelled model-generated assumptions as verified facts.

The Synthesiser produces a final result plus:
- accepted contributions and their source references;
- conflicting claims and resolution rationale;
- unresolved uncertainty;
- duplicate effort identified;
- handoff/message trace;
- resource consumption and human interventions.

## 7. Metrics

For each task-run, collect Q, N, R, F and ES (0–100), redundancy percentage, elapsed time, compute/token usage, messages, tool calls, retries, human interventions, handoffs, source coverage and reusable knowledge.

Calculate normalized BEQ only after applying CIEB v0.1 normalization. Report all component scores and raw metrics. Feasibility is a separate hard gate. No fabricated scores or backfilled values.

## 8. Instrumentation gates

The experiment cannot begin as an empirical comparison until these are verified:

1. **ICV identity:** five distinct, auditable lane identities.
2. **Permission enforcement:** context/tool permissions and denial behavior.
3. **Message trace:** all inter-lane messages and handoffs retained.
4. **Memory trace:** reads/writes, provenance and retrieval recorded.
5. **Resource accounting:** tokens/compute/time and tool usage measured per lane.
6. **Replay:** run configuration and inputs can be reproduced.
7. **Independent scoring:** evaluators and rubric are separated from generation.
8. **Isolation:** each architecture arm's context and outputs are isolated to prevent contamination.

If any required instrumentation is missing, the run may be used to test workflow design but must be labelled **INSTRUMENTATION PILOT / NOT AN EMPIRICAL COMPARISON**.

## 9. Current baseline observations

From source inspection of `openportalmax1/max-portal1` main:
- Three.js scene and spatial controls exist in `apps/marketplace/src/chess/ChessScene.tsx`; this is implementation evidence, not full immersive device acceptance.
- `apps/marketplace/src/chess/localGame.ts` explicitly says the owner's MAX-CHESS engine is not connected in that local path.
- `apps/marketplace/src/chess/maxChessDoctrine.ts` contains a pressure/telemetry heuristic, not proof of a complete proprietary chess engine.
- A `BemaxReasoner` source implementation exists, but it does not by itself demonstrate multi-ICV identity-bound execution, permissioned handoffs or traceable shared memory.
- Current `MAX-ARCHITECTURE/sim`, `MAX-ARCHITECTURE/virtual` and `PLATFORM/icv-runtime` placeholders are not runtime evidence.
- Cloudflare Worker deployment metadata was observed; public route/entry-point and health evidence remain incomplete.
- CodeRabbit/Codex reviews must be observed as completed review outputs, not inferred from app installation or a running status.

## 10. Decision gates

- **Gate A — Instrumentation ready:** all eight instrumentation gates pass.
- **Gate B — Pilot valid:** 90 planned task-runs complete or exclusions are accounted for; raw evidence is preserved.
- **Gate C — Advantage supported:** ICV mesh outperforms at least one baseline on predeclared primary metrics with uncertainty and no unacceptable feasibility/security regression.
- **Gate D — Scale justified:** repeated performance across task families and measured coordination overhead justify expansion beyond five lanes.

No scale-up follows from one successful conceptual run. No claim of BEMAX superiority over named external systems follows from this experiment.

## 11. Current disposition

**DESIGN READY / EXECUTION NOT STARTED.**

The current connected GitHub/Cloudflare tools do not themselves provide a verified five-lane ICV runtime with complete message, memory and token accounting. The next engineering task is to implement or connect the minimal traceable prototype, then verify the instrumentation before collecting comparative results.

No production deployment, migration, live payment, merge or MAX-CHESS release is authorized by this protocol.


## 12. Updated source evidence and implementation boundary

Repository: `openportalmax1/max-portal1`  
Inspected source baseline: `84cfe903daf8fc238dc077580c93f3f229bd2aa9`

- ICV runtime: `apps/worker/src/icvs/runtime/types.ts`, `registry.ts`, `lifecycle.ts`, `execution.ts`, `metrics.ts`; administrative route `apps/worker/src/routes/icv-registry.ts`; tests `apps/worker/test/icv-foundation.test.ts`.
- A project ICV vertical slice is also wired in source: `apps/worker/src/index.ts` wraps fetch/scheduled handling with `withEmbeddedProjectICV`; `apps/worker/src/project-orchestration.ts` claims governed steps and invokes the executor; `apps/worker/src/project-icv-gateway.ts` validates identity, assignments, dependencies, leases, provider controls and idempotent receipts. `tests/integration/project-icv-gateway.spec.ts` and `tests/integration/project-orchestration.spec.ts` contain synthetic integration coverage, including sequential ICV work and Governor review. These tests were inspected but not executed in this session.
- The execution service requires a deployed lifecycle state and a trusted handler bound to an ICV. The runtime classes are source implementation, not proof that named five-ICV experiment lanes are registered, deployed, permissioned and wired.
- The current execution result schema records task ID, success, output, duration and confidence; the metrics window retains bounded execution samples. This is not full CIEB telemetry: token accounting, message traces, memory provenance, tool costs, per-lane compute and independent scoring still need instrumentation.
- MAX SIM includes a deterministic engine and process-local API service. The BEMAX adapter currently retrieves the latest completed scenario; it does not author or execute a new scenario itself. The seeded Scenario Lab is a bounded toy model and must not be mistaken for MAX-CHESS simulation qualification.
- ICV identity and permission semantics must be distinguished from specialist ICVs as assigned execution capabilities. Those specialist ICVs are not synonymous with the ten MAX// domain units; they are execution lanes that may invoke domain capabilities through governed contracts.

**Updated disposition:** IMPLEMENTATION COMPONENTS RECOVERED / FIVE-LANE INTEGRATION AND EXPERIMENTAL INSTRUMENTATION NOT VERIFIED / EMPIRICAL RUN NOT STARTED.


## 13. Existing ICV workflow baseline versus the five-ICV experiment

The repository's existing project-orchestration design is a valuable foundation, not a reason to rebuild the ICV architecture.

- `docs/engineering/PROJECT_ORCHESTRATION.md` describes Governor-created plans with up to eight dependency-ordered steps, registered research/analysis/writing/review capabilities, per-step review, and a final Governor review.
- `icvs/max-layer.ts` defines five workflow steps: discovery, research, structure, narrative and review. These steps reuse four capability types (analysis, research, writing, review); five steps do not mean five distinct ICV identities.
- `apps/worker/d1/runtime-icv-seed.sql` declares four ICVs: research active, analysis/writer/review inactive.
- `wrangler.project-icv.toml` defines a separate private executor Worker (`workers_dev=false`, `preview_urls=false`) with a legacy D1 target. The Cloudflare connector could not access the legacy `max-portal` Worker/account referenced by root configuration; only the new-account `max-portal1` resource was inspectable, and it is not yet mapped to the candidate.
- The five experimental roles therefore require an explicit capability/identity mapping and governed implementation. They must not be faked by relabelling the existing four capability identities.

**Recommended implementation path:** reuse the existing project workflow, Governor review, lease, idempotency, and D1 evidence contracts; introduce five distinct prototype ICV identities and capability mappings in an isolated branch; add permission and telemetry contracts; test locally/CI; only then request staging authorization. Do not apply database migrations or deploy as part of this documentation/qualification step.
