# WP015.10 — MAX// Specialist Workforce Activation and Orchestration

**Status:** ACTIVATION REGISTER BASELINE — EVIDENCE INCOMPLETE  
**Date:** 2027-01-01  
**Programme:** WP015 — MAX-CHESS First Release  
**Repository baseline:** `openportalmax1/max-portal1`, main at `84cfe903daf8fc238dc077580c93f3f229bd2aa9`  
**Branch:** `wp015-10/max-workforce-activation-register`

## 1. Objective

Convert the defined MAX// specialist-workforce architecture into an evidence-backed, safely assignable operating model for the MAX-CHESS R1 build process.

This register distinguishes:
1. **Defined** — a role, remit or architecture has been specified.
2. **Implemented** — inspectable software, workflow, configuration or documented procedure exists.
3. **Connected** — the required integration or access path is verified.
4. **Runtime-verified** — the unit has successfully executed a scoped task in the intended environment.
5. **Assigned** — a named task, input, output, owner, boundary and acceptance test have been recorded.
6. **Operational** — repeatable execution and evidence meet the defined acceptance criteria.

A status at one level does not imply the next. A role definition, installed app, connected account, branch, prompt, or planned assignment is not proof of an operating specialist.

## 2. Architecture and control boundaries

- **BEEMAX** is the intended coordination and adaptive-intelligence layer for the specialist workforce. Its operational orchestration is not yet demonstrated by this register.
- **ICV (Identity-Coordinated Virtualization)** preserves identity, provenance, permissions, context and routing boundaries. ICV is not itself a workforce unit.
- **MAX VIRTUAL / Portal-OS1** is the intended operating environment for integrations, capability discovery, workflow execution and deployment coordination. Its complete runtime is not yet accepted.
- **MAX-LLM** proposes and coordinates reasoning/synthesis under bounded contracts; **MAX-DNN** supplies pattern recognition and heuristic proposals; **MAX Solver** performs deterministic verification. These are defined capability roles, not evidence of three live, independently connected services.
- **Human release authority** retains final acceptance, security, standards and deployment decisions. Automated reviewers and specialist outputs are advisory unless explicitly qualified and authorized.
- GitHub is used for source control and review. Cloudflare is used for infrastructure and deployment. A connected account does not prove a running service or successful deployment.
- Preserve repository lineage and independent application boundaries. No cross-repository merge, production migration, deployment, secret exposure or shared-database assumption is authorized by this work package.

## 3. Evidence status vocabulary

| Status | Meaning |
|---|---|
| DEFINED | Role/remit exists in the MAX// architecture. |
| IMPLEMENTED-PARTIAL | Some inspectable implementation or workflow exists; scope is incomplete. |
| CONNECTED | A specific integration/account is connected; this does not imply successful execution. |
| RUNTIME-UNVERIFIED | No current execution evidence for the stated task/environment. |
| ASSIGNED-PENDING | A bounded work assignment is recorded but has not yet been accepted and executed by a verified unit. |
| VERIFIED-EXECUTION | Reproducible execution evidence exists for a scoped task. |
| OPERATIONAL | Repeatable, governed execution and acceptance evidence exist. |
| BLOCKED | A known prerequisite prevents safe execution. |
| NOT-APPLICABLE | No execution responsibility in this release scope. |

## 4. Specialist workforce activation register

The benchmark set used for strategic breadth comparison is NVIDIA, IBM, Microsoft, Palantir, IonQ, Bloomberg and Stripe. This is a capability benchmark only; it does not imply affiliation, partnership, equivalent scale, or independently validated parity.

| Specialist unit | Defined remit | MAX-CHESS R1 workstream | Current evidence / status | Activation requirement and immediate deliverable |
|---|---|---|---|---|
| **MAX AI** | Chess intelligence, adaptive player experience, learning and analysis capabilities | PLAY / ENGINE / ACADEMY | DEFINED; partial chess doctrine and heuristic sources recovered; proprietary MAX engine connection and adaptive runtime unverified | Inventory engine/adaptive components; map each feature to actual provider; produce capability matrix and reproducible acceptance cases. Do not label heuristics as a qualified engine. |
| **MAX SIM** | Scenario modelling, simulation, controlled testing and replay | PLAY / ARENA / RESEARCH | DEFINED; existing SIM evidence is primarily read/projection-oriented; full scenario creation and execution unverified | Demonstrate scenario authoring, execution, deterministic replay and evidence capture; otherwise provide bounded test harness support only. |
| **MAX SECURITY** | Identity, session, authorization, abuse protection, security review | Accounts / multiplayer / marketplace / payments | DEFINED; no active specialist assignment or completed security acceptance evidenced in the current baseline | Assign identity/session threat model; test roles, guest policy, origin, expiry, revocation, isolation and cleanup. BLOCK release claims until evidence exists. |
| **MAX GEOS** | Geographic and international platform capabilities | International readiness / regional access | DEFINED; separate GEOS catalogue and staging work exists; no verified MAX-CHESS integration assignment | Inventory jurisdiction, localization, regional availability and catalogue dependencies; keep GEOS service ownership separate. |
| **MAX MARKET** | Marketplace, memberships, commercial participation and creator economy | MARKET / memberships / tournament products | DEFINED; marketplace foundations exist in separate work; MAX-CHESS commercial flows not accepted | Map products, entitlements, seller/organizer roles, fees, receipts and fulfilment; identify what is actually sellable in R1. |
| **MAX FINANCE** | Financial/economic modelling, payment and settlement boundaries | Memberships / entry fees / revenue share | DEFINED; wallet/settlement boundaries are separate work; no verified MAX-CHESS settlement flow | Produce funds-flow and ledger boundary map; specify authorization, reconciliation, refunds, receipts and settlement evidence. No live-money claims until qualified. |
| **MAX INTERNET** | Network/infrastructure, connectivity, service availability and platform operations | Web delivery / API / multiplayer connectivity | DEFINED; GitHub and Cloudflare integrations connected; one Cloudflare build was previously observed in progress, not a verified application deployment | Verify target account, Worker/Pages bindings, routes, health checks, deployment revision and recovery. Distinguish build from deploy and configured from observed traffic. |
| **MAX GOVERNANCE** | Standards, provenance, risk, release assurance and Q5+ qualification | Q5+ / release governance | DEFINED; Q5+ benchmark-parity framework is a proposed internal candidate; WP015 qualification document is merged to main | Maintain evidence ledger, applicability and thresholds; missing evidence remains UNVERIFIED. Human standards/release acceptance required. |
| **MAX QUANTUM** | Quantum research, methods, products and research pathways | Research roadmap only | DEFINED as an independent domain; no MAX-CHESS quantum execution evidence | Produce a research scoping note only if relevant. No quantum chess execution or advantage claims in R1. |
| **MAX ECONOMIC** | Economic models, incentives, market analysis and ecosystem design | Tournament economics / memberships / creator incentives | DEFINED; MAX-CHESS economic model not empirically qualified | Model fees, incentives, unit economics and abuse scenarios; label assumptions and simulations separately from observed results. |

### Cross-cutting cognitive and orchestration capabilities

| Capability | Intended responsibility | Current status | Required proof |
|---|---|---|---|
| BEEMAX | Coordinate specialist work, adaptive context and multi-domain synthesis | DEFINED; end-to-end live orchestration unverified | Demonstrate an end-to-end multi-unit task with identity, routing, state, handoffs, error handling and traceable outputs. |
| ICV | Identity/context/provenance/permission coordination | DEFINED; complete runtime enforcement unverified | Demonstrate policy-enforced identity and context propagation across at least two independent execution lanes, including denial and audit cases. |
| MAX-LLM | Reasoning, intent translation and bounded task coordination | DEFINED; adapter/runtime qualification pending | Contract tests for schema-bounded inputs/outputs, provenance and refusal/escalation boundaries. |
| MAX-DNN | Pattern recognition and proposal/heuristic generation | DEFINED; connected MAX// runtime unverified | Reproducible evaluation dataset, quality metrics, false-positive analysis and human review boundary. |
| MAX Solver | Deterministic verification | DEFINED; MAX// adapter/runtime qualification pending | Golden tests, deterministic repeatability, error handling and independent verification of outputs. |
| MAX VIRTUAL / Portal-OS1 | Operating environment, capability and integration management | IMPLEMENTED-PARTIAL; not fully accepted | Demonstrate discovery, permissioned invocation, state continuity, observability and controlled deployment workflow. |

### External engineering/review tools

| Tool | Role in the workforce | Current status | Boundary |
|---|---|---|---|
| GitHub integration | Source/repository/PR access | CONNECTED | Access is account- and permission-scoped; not an autonomous engineering team. |
| Cloudflare integration | Infrastructure inspection and permitted operations | CONNECTED | Connected access does not prove deployed resources or production readiness. |
| CodeRabbit | Automated first-line code/document review | GitHub App installed; earlier review attempts were skipped/no review result returned. Current review on this register not yet requested. | Reviewer tool, not a MAX// specialist domain unit. Findings require triage and human acceptance. |
| Codex review | Supplemental automated review | A prior review was initiated on the MAX-CHESS qualification PR; no result is asserted here. | Supplemental; not a substitute for CodeRabbit, QA or human release authority. |
| MAX Software Factory | Build/workflow capability | Recovered/partial; autonomous production workforce not established | Treat each build target and platform capability as separately qualified. |

## 5. Initial MAX-CHESS assignment queue

These are controlled assignments to be activated after the relevant unit's execution path and authority are verified. They are not claims that the work has already been executed.

| Assignment ID | Unit(s) | Bounded task | Required output | Acceptance / stop condition |
|---|---|---|---|---|
| WF-CHESS-01 | MAX AI | Inventory chess rules, doctrine, practice heuristics, external engine adapters and proprietary-engine claims | Engine/provider capability map; feature-to-provider traceability | Stop any unsupported MAX engine or MAX-QGA performance claim. |
| WF-CHESS-02 | MAX SIM | Qualify replay/scenario test capability | Reproducible scenario and replay test report | Read-only projections must not be represented as full simulation. |
| WF-CHESS-03 | MAX SECURITY | Qualify account, guest, session and multiplayer security boundary | Threat model, test matrix, findings and remediation list | Block affected release scope on unresolved critical/high findings. |
| WF-CHESS-04 | MAX GEOS | Map internationalization and regional dependencies | GEOS dependency and readiness report | No deployment or shared-state assumption without explicit integration contract. |
| WF-CHESS-05 | MAX MARKET + MAX FINANCE + MAX ECONOMIC | Define sellable R1 products and commercial controls | Product/entitlement/funds-flow/economic model | No live payments or settlement until the relevant flow is implemented and tested. |
| WF-CHESS-06 | MAX INTERNET | Verify staging architecture and deployed revision | Infrastructure map, deployment evidence and health/recovery report | A build, dry run or configured Worker is not deployment proof. |
| WF-CHESS-07 | MAX GOVERNANCE | Apply BP-01–BP-09 evidence requirements to the candidate | Evidence ledger and qualification disposition | Unknown thresholds or missing evidence remain UNVERIFIED; no automatic pass. |
| WF-CHESS-08 | MAX QUANTUM | Define a non-blocking research pathway | Research scoping note or NOT-APPLICABLE disposition | No quantum capability claims in R1 absent demonstrated implementation. |
| WF-CHESS-09 | BEEMAX + ICV + MAX VIRTUAL | Demonstrate one permissioned, traceable cross-unit workflow | Orchestration trace with identity, handoffs, outputs and recovery | Do not claim workforce orchestration is operational until the complete trace is reproducible. |

## 6. Assignment contract

Every activated task must record:
- assignment ID and work-package reference;
- requesting authority and accountable human owner;
- unit/tool and exact runtime/version;
- input artefacts, source revision and provenance;
- permitted scope, permissions, exclusions and data classification;
- expected output schema/format and evidence location;
- acceptance tests, reviewer and escalation route;
- execution timestamps, logs, failures, retries and final disposition.

No unit may expand scope, change another unit's authority, merge code, alter production data, expose secrets, or deploy without explicit authorization.

## 7. Activation gates

A specialist is **ACTIVE FOR A TASK** only after all applicable gates pass:

1. **Identity and authority:** identity, permission and accountable owner are known.
2. **Implementation:** inspectable implementation or approved external capability is identified.
3. **Connection:** required integration is connected with least-privilege access.
4. **Runtime:** a bounded task executes in the intended environment.
5. **Evidence:** inputs, outputs, logs and revision provenance are retained.
6. **Quality:** acceptance tests and independent review pass.
7. **Recovery:** failure, timeout, retry, rollback and escalation behavior are understood.
8. **Governance:** human approval boundaries and data handling are respected.

A unit may be active for one narrow task while remaining unqualified for broader work. Status must always name the task and environment.

## 8. Immediate execution sequence

1. Confirm the repository and branch baseline; preserve the merged WP015 qualification record.
2. Inspect current source and integrations for each specialist's claimed implementation before changing status.
3. Create one assignment record per unit, beginning with MAX AI, MAX SIM, MAX SECURITY, MAX INTERNET and MAX GOVERNANCE because these are closest to MAX-CHESS R1 qualification.
4. Run only bounded, non-production verification tasks through available connected integrations.
5. Record evidence and blockers; do not infer execution from architecture documents or installed integrations.
6. Request CodeRabbit review for the resulting PR if the review path is available; if skipped or unavailable, record that fact and use a documented human review instead.
7. Keep assignments for MAX GEOS, MAX MARKET, MAX FINANCE, MAX ECONOMIC and MAX QUANTUM scoped to their domain boundaries and release relevance.

## 9. Baseline disposition

**Current overall workforce status: ARCHITECTURE DEFINED; PARTIAL IMPLEMENTATION AND CONNECTIVITY; FULL WORKFORCE RUNTIME NOT VERIFIED.**

This is not a finding that the workforce does not exist. It is a finding that the available evidence does not yet establish repeatable, coordinated execution across all ten specialist units.

**WP015.10 initial deliverable:** this register and bounded assignment queue.  
**Next acceptance target:** at least one reproducible, permissioned cross-unit MAX-CHESS task with recorded evidence, followed by unit-by-unit activation decisions.  
**Release boundary:** this work package does not authorize merge, production deployment, migration, live payments or publication of unvalidated engine claims.


## 10. Directly observed repository and infrastructure evidence

Observed during WP015.10 execution on 2027-01-01. These observations refine the baseline above; they do not establish end-to-end workforce operation.

### Source evidence

- The repository tree contains a substantial MAX-CHESS implementation under `apps/marketplace/src/chess/`, including `ChessScene.tsx`, visual renderer/stage/piece-model modules, animation modules, `spatialContract.ts`, doctrine, practice, tournament and test files.
- `ChessScene.tsx` imports Three.js, OrbitControls, board-stage/camera logic, piece models and move animation. This is evidence of an implemented 3D scene path, not acceptance evidence for the required fully immersive 3D product across supported desktop/mobile devices.
- `apps/marketplace/src/chess/localGame.ts` explicitly constructs a `chess.js` local game and states that the owner's MAX-CHESS engine is not connected. Therefore MAX AI cannot claim that the proprietary engine is active in this path.
- `apps/marketplace/src/chess/maxChessDoctrine.ts` implements a pressure/telemetry heuristic. It must remain labelled as a heuristic capability, not a complete chess engine or verified MAX-QGA execution.
- A BEEMAX reasoner implementation exists at `apps/worker/src/bemax/orchestration/bemax-reasoner.ts`; the inspected implementation combines a provider and memory-graph retrieval. Source existence is not evidence of a live BEEMAX-coordinated specialist workforce.
- The current repository tree includes `MAX-ARCHITECTURE/sim/.gitkeep`, `MAX-ARCHITECTURE/virtual/.gitkeep` and `PLATFORM/icv-runtime/.gitkeep`. These specific directories are placeholders, not proof of a complete runtime. Separate historical/changed-file artifacts must be assessed by provenance and integration before being treated as active product code.
- The tree includes security-related source, dashboards, policy and D1 migration artefacts. This establishes implementation material to inspect, not a completed security qualification or active MAX SECURITY assignment.

### Cloudflare runtime observation

A read-only Cloudflare architecture inspection of Worker `max-portal1` in the intended new account returned:
- A deployed Worker deployment and version allocation were present at inspection time.
- The `workers.dev` endpoint was disabled.
- Logs and traces were disabled.
- The inspection found no enabled workers.dev endpoint and did not establish a public application route or custom-domain entry point.

Disposition: MAX INTERNET is **CONNECTED / PARTIALLY DEPLOYED / PUBLIC ENTRY-POINT UNVERIFIED**, not fully operational for the MAX-CHESS public experience. A deployed Worker version alone is not proof that the product is reachable or healthy.

### CodeRabbit review observation

A manual review request was posted on PR #4. CodeRabbit responded with its **skip review** notice and a “Trigger review” checkbox tied to its OSS review eligibility documentation. The PR currently has no submitted CodeRabbit review. This is a confirmed skip, not a pass or review approval. Human review remains required unless an eligible CodeRabbit review is actually returned.

### Evidence disposition

These findings strengthen the implementation inventory while preserving the operational boundary:
- MAX-CHESS has real 3D and chess-domain source code; the proprietary engine connection and full immersive acceptance remain unverified.
- BEEMAX has inspectable reasoner source; live multi-unit orchestration remains unverified.
- Security implementation artefacts exist; runtime security acceptance remains unverified.
- A Cloudflare Worker is deployed; public reachability and application health remain unverified.
- MAX SIM and MAX VIRTUAL must be assessed against their actual execution paths, not placeholder directories or historical artifacts alone.


## 11. Coordinated Intelligence Efficiency Benchmark (CIEB)

The MAX// workforce will be evaluated using the **MAX// Coordinated Intelligence Efficiency Benchmark (CIEB) v0.1**, proposed as an internal experimental protocol.

- Protocol: `docs/research/CIEB-MAX-COORDINATED-INTELLIGENCE-EFFICIENCY-BENCHMARK.md`
- First application: `docs/research/WP015-10-1-CIEB-FIVE-ICV-MAX-CHESS-PILOT.md`
- Experimental arms: 25-agent generic baseline; five-agent specialist baseline; five-lane ICV mesh.
- Five ICV lanes: Architect, Researcher, Market, Risk and Synthesiser.
- Ten MAX// specialist workforce units remain separate domain capabilities; ICVs coordinate identity, context, provenance and permissions across capabilities.
- Pilot design: 10 fixed MAX-CHESS tasks × 3 arms × 3 repetitions = 90 planned task-runs.

**Current disposition:** CIEB protocol and pilot design are documented. Instrumented five-ICV runtime is not yet established; no empirical run has started. Historical Run 001 and Run 002 scores remain illustrative and are not carried into the workforce evidence ledger as measured performance.

The proposed BEQ is retained as a composite index, with normalized components and raw metric reporting. Feasibility, security and release acceptance remain independent gates. No external comparative superiority claim is permitted.
