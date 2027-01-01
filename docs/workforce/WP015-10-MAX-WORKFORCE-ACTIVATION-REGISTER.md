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
- **ICV (Identity-Coordinated Virtualization)** is the identity-bound virtualization and boundary concept: it coordinates identity, provenance, permissions, context and routing. A **specialist ICV** is an assigned execution capability/worker within a governed workflow; it may carry a remit that maps to one or more of the ten MAX// domains. The ICV concept is not itself one of the ten workforce domains, and a registered specialist ICV is not automatically running, trusted or authorized.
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
| **MAX AI** | Chess intelligence, adaptive player experience, learning and analysis capabilities | PLAY / ENGINE / ACADEMY | IMPLEMENTED-PARTIAL: `apps/marketplace/src/chess/ChessScene.tsx`, `localGame.ts` and `maxChessDoctrine.ts` provide a 3D scene, local rules path and heuristic doctrine; proprietary MAX engine connection and adaptive runtime unverified | Inventory engine/adaptive components; map each feature to actual provider; produce capability matrix and reproducible acceptance cases. Do not label heuristics as a qualified engine. |
| **MAX SIM** | Scenario modelling, simulation, controlled testing and replay | PLAY / ARENA / RESEARCH | IMPLEMENTED-PARTIAL: repository contains a deterministic simulation engine, process-local simulation service, MAX-SIM completed-run retrieval API and toy Scenario Lab; MAX-CHESS-specific scenario authoring/execution and durable production orchestration remain unverified. | Demonstrate MAX-CHESS scenario authoring, execution, deterministic replay and evidence capture; distinguish process-local engine, toy model and stored-run projection. |
| **MAX SECURITY** | Identity, session, authorization, abuse protection, security review | Accounts / multiplayer / marketplace / payments | IMPLEMENTED-PARTIAL: security routes, staff-auth/session code, role policy and audit migrations/tests exist in the repository; MAX-CHESS R1 production identity and authorization acceptance remains BLOCKED/UNVERIFIED. | Qualify role, guest policy, origin, expiry, revocation, isolation and cleanup against the R1 host and revision. |
| **MAX GEOS** | Geographic and international platform capabilities | International readiness / regional access | DEFINED; this repository contains MAX-GEOS reports, but its WP001 implementation report says NOT STARTED and its test report only records limited historical synthetic evidence. No MAX-CHESS integration is verified. | Recover canonical GEOS source/ownership, data rights and intended service boundary; do not infer implementation from catalogue/report presence. |
| **MAX MARKET** | Marketplace, memberships, commercial participation and creator economy | MARKET / memberships / tournament products | IMPLEMENTED-PARTIAL: Marketplace app and MAX-CHESS commercial/workstream source and tests exist; customer-facing MAX-CHESS product, entitlement and seller/organizer flows remain unaccepted. | Map products, entitlements, seller/organizer roles, fees, receipts and fulfilment; identify what is actually sellable in R1. |
| **MAX FINANCE** | Financial/economic modelling, payment and settlement boundaries | Memberships / entry fees / revenue share | IMPLEMENTED-PARTIAL: customer-payments bridge, sandbox/reconciliation migrations and ICV finance/revenue modules exist in source; no MAX-CHESS live settlement or end-to-end payment acceptance is verified. | Produce funds-flow and ledger boundary map; qualify authorization, reconciliation, refunds, receipts and settlement evidence. No live-money claims until qualified. |
| **MAX INTERNET** | Network/infrastructure, connectivity, service availability and platform operations | Web delivery / API / multiplayer connectivity | IMPLEMENTED-PARTIAL; GitHub connector is connected as account `openportalmax1` for repository `openportalmax1/max-portal1`. Cloudflare connector can inspect account `3967f13e9c6ce899f4e177c113734a1e` and Worker `max-portal1`, but that observed resource is not yet mapped to this candidate: root `wrangler.toml` names `max-portal` and targets a different legacy account. Candidate staging deployment remains UNVERIFIED. | Reconcile account/name/config mismatch, resolve staging authorization error 7403, identify intended preview URL and candidate revision, then verify health, routing and recovery. |
| **MAX GOVERNANCE** | Standards, provenance, risk, release assurance and Q5+ qualification | Q5+ / release governance | IMPLEMENTED-PARTIAL: MAX-CHESS R1 qualification plan and candidate BP-01–BP-09 evidence framework exist; formal MAX standard approval and independent release acceptance are not established. | Maintain evidence ledger, applicability and thresholds; missing evidence remains UNVERIFIED. Human standards/release acceptance required. |
| **MAX QUANTUM** | Quantum research, methods, products and research pathways | Research roadmap only | DEFINED as an independent domain; no MAX-CHESS quantum execution evidence | Produce a research scoping note only if relevant. No quantum chess execution or advantage claims in R1. |
| **MAX ECONOMIC** | Economic models, incentives, market analysis and ecosystem design | Tournament economics / memberships / creator incentives | DEFINED; MAX-CHESS economic model not empirically qualified; no completed R1 economic-model execution evidenced. | Model fees, incentives, unit economics and abuse scenarios; label assumptions and simulations separately from observed results. |

### Cross-cutting cognitive and orchestration capabilities

| Capability | Intended responsibility | Current status | Required proof |
|---|---|---|---|
| BEEMAX | Coordinate specialist work, adaptive context and multi-domain synthesis | DEFINED; end-to-end live orchestration unverified | Demonstrate an end-to-end multi-unit task with identity, routing, state, handoffs, error handling and traceable outputs. |
| ICV | Identity/context/provenance/permission coordination; specialist ICVs are governed assigned execution capabilities | IMPLEMENTED-PARTIAL / INTEGRATION-TESTED (synthetic): registry, lifecycle, capability resolver, handler execution, D1 administration, and a project-ICV gateway are wired through Worker entry and project orchestration. Integration tests exercise sequential ICV steps with Governor review. The current configured capability set is research/analysis/writing/review (four ICV identities); the requested five distinct Architect/Researcher/Market/Risk/Synthesiser lanes, production deployment, live registrations and full CIEB telemetry are not verified. | Demonstrate policy-enforced identity/context propagation and two independently permissioned specialist lanes, including denial, audit, trace and recovery cases. |
| MAX-LLM | Reasoning, intent translation and bounded task coordination | DEFINED; adapter/runtime qualification pending | Contract tests for schema-bounded inputs/outputs, provenance and refusal/escalation boundaries. |
| MAX-DNN | Pattern recognition and proposal/heuristic generation | DEFINED; connected MAX// runtime unverified | Reproducible evaluation dataset, quality metrics, false-positive analysis and human review boundary. |
| MAX Solver | Deterministic verification | DEFINED; MAX// adapter/runtime qualification pending | Golden tests, deterministic repeatability, error handling and independent verification of outputs. |
| MAX VIRTUAL / Portal-OS1 | Operating environment, capability and integration management | IMPLEMENTED-PARTIAL; not fully accepted | Demonstrate discovery, permissioned invocation, state continuity, observability and controlled deployment workflow. |

### External engineering/review tools

| Tool | Role in the workforce | Current status | Boundary |
|---|---|---|---|
| GitHub integration | Source/repository/PR access | CONNECTED — account `openportalmax1` (`openportalmax1@proton.me`); verified repository scope `openportalmax1/max-portal1`, including WP015.10 branch and PR #4. Evidence: PR #4 and commits `325e8ed`, `626fbd8`, `072fb945`, `6a86dda`, `b583aa66`. | Access is account- and repository-permission-scoped; not an autonomous engineering team. |
| Cloudflare integration | Infrastructure inspection and permitted operations | CONNECTED for read-only inspection of account `3967f13e9c6ce899f4e177c113734a1e`; Worker `max-portal1` observed, but not proven to be the candidate target. Evidence: Worker architecture inspection 2027-01-01; deployed Worker version `55f2c242-74ba-496d-b4ae-9e3c1f0134e7`; candidate mapping unresolved against root `wrangler.toml`. | Connected access does not prove that the candidate is deployed, publicly reachable or production-ready. |
| CodeRabbit | Automated first-line code/document review | GitHub App installed. A formal review was submitted on PR #4 at commit `4d0b001` with four minor actionable findings; it did not review later commits. Current PR head requires re-review after remediation. | Reviewer tool, not a MAX// specialist domain unit. Findings require triage and human acceptance. |
| Codex review | Supplemental automated review | Review completed on PR #4 commit `626fbd8` with three actionable findings; later CIEB commits are outside that reviewed revision and require re-review. | Supplemental; not a substitute for CodeRabbit, QA or human release authority. |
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
| WF-CHESS-06 | MAX INTERNET + MAX SECURITY | Verify candidate staging architecture, target mapping and deployment revision | Account/config reconciliation, intended preview URL, health checks, route/binding map, access tests and recovery report | BLOCKED until Cloudflare error 7403 is resolved and intended account/name/revision are attested. Pass requires candidate URL to return the declared health response, revision attestation matching the PR head, authorized access tests, and documented recovery. A build, dry run or unrelated Worker is not deployment proof. |
| WF-CHESS-07 | MAX GOVERNANCE | Apply BP-01–BP-09 evidence requirements and disposition release blockers | Evidence ledger, gate-to-assignment traceability and qualification disposition | Use `docs/releases/MAX-CHESS-R1-QUALIFICATION.md`; unknown thresholds or missing evidence remain UNVERIFIED; no automatic pass. |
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
- The current repository tree includes placeholder directories `MAX-ARCHITECTURE/sim/.gitkeep`, `MAX-ARCHITECTURE/virtual/.gitkeep` and `PLATFORM/icv-runtime/.gitkeep`. Other implementation source exists separately (including `max-core/simulation/engine.ts` and `apps/worker/src/icvs/runtime/`); the placeholders are not proof of a complete runtime, and the separate source must be assessed for wiring, deployment and task-specific execution.
- The tree includes security-related source, dashboards, policy and D1 migration artefacts. This establishes implementation material to inspect, not a completed security qualification or active MAX SECURITY assignment.

### Cloudflare runtime observation

A read-only Cloudflare architecture inspection of Worker `max-portal1` in the intended new account returned:
- A deployed Worker deployment and version allocation were present at inspection time.
- The `workers.dev` endpoint was disabled.
- Logs and traces were disabled.
- The inspection found no enabled workers.dev endpoint and did not establish a public application route or custom-domain entry point.

Disposition: a Worker resource is deployed in the inspected account, but its mapping to this repository's MAX-CHESS candidate is unverified. The root `wrangler.toml` points to a different Worker name and legacy account. MAX INTERNET is **CONNECTED FOR READ-ONLY INSPECTION / CANDIDATE DEPLOYMENT UNVERIFIED / PUBLIC ENTRY-POINT UNVERIFIED**. A deployed Worker version alone is not proof that this product is reachable or healthy.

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


## 12. Evidence references and release-blocker traceability

**Repository evidence baseline for source references below:** `openportalmax1/max-portal1@84cfe903daf8fc238dc077580c93f3f229bd2aa9`. Paths are relative to that repository and can be opened at that revision.

| Domain / claim | Evidence reference | What it establishes—and what it does not |
|---|---|---|
| MAX AI chess scene | `apps/marketplace/src/chess/ChessScene.tsx` | Three.js scene, OrbitControls, camera/stage, piece models and animation source. Not physical-device acceptance. |
| MAX AI local rules | `apps/marketplace/src/chess/localGame.ts` | Local `chess.js` rules path; file explicitly says the owner's MAX-CHESS engine is not connected. |
| MAX AI doctrine | `apps/marketplace/src/chess/maxChessDoctrine.ts` | Heuristic pressure/telemetry and shallow move-selection implementation; not a qualified chess engine. |
| MAX SIM | `max-core/simulation/engine.ts`; `services/api-gateway/src/services/simulations.ts`; `apps/pages/src/components/max-sim/scenario-lab.ts`; `apps/worker/src/max-sim.ts`; `apps/worker/src/bemax/tools/max-sim.ts` | Deterministic engine, process-local create/advance/replay service, toy what-if lab and completed-run retrieval adapter. Does not prove MAX-CHESS scenario authoring, persistent production execution or multi-ICV simulation. |
| MAX SECURITY | `apps/worker/src/routes/security.ts`; `apps/worker/src/routes/staff-auth.ts`; `apps/worker/src/security-audit.ts`; `apps/pages/src/security/RolePolicy.ts`; `tests/integration/staff-auth.spec.ts`; `tests/rbac/permissions.spec.ts` | Security/session/role/audit source and test assets. Not proof of R1 host-level production identity acceptance. |
| MAX GEOS | `MAX-GEOS-WP001-IMPLEMENTATION-REPORT.md`; `MAX-GEOS-WP001-TEST-RESULTS.md` | Current report says implementation NOT STARTED; tests are limited historical synthetic evidence. Not a deployed GEOS product. |
| MAX MARKET | `apps/marketplace/src/chess/`; `apps/marketplace/src/chess/__tests__/marketWorkstreams.test.ts`; `apps/customer-payments/src/` | Marketplace/chess and payment-related source/test presence. Not acceptance of MAX-CHESS commercial flows or live settlement. |
| MAX FINANCE | `apps/customer-payments/src/`; `apps/customer-payments/migrations/`; `icvs/mmos/finance.ts`; `icvs/mmos/payment-evidence.ts` | Payment/sandbox and financial-evidence source. Not live payment/settlement qualification. |
| ICV runtime | `apps/worker/src/icvs/runtime/{types,registry,lifecycle,execution,metrics}.ts`; `apps/worker/src/icvs/capability-resolver.ts`; `apps/worker/src/routes/icv-registry.ts`; `apps/worker/test/icv-foundation.test.ts` | Runtime classes, lifecycle, handler-based execution, metrics, administrative registry and tests exist. Not proof that the five experimental ICVs are registered, deployed, wired to trusted handlers or running as a coordinated mesh. |
| BEEMAX reasoner | `apps/worker/src/bemax/orchestration/bemax-reasoner.ts` | Provider + memory retrieval reasoner source. Not multi-specialist orchestration proof. |
| MAX VIRTUAL / Portal | `MAX-ARCHITECTURE/virtual/.gitkeep`; `apps/pages/src/pages/mission-control/` | Placeholder plus UI source. Full MAX VIRTUAL acceptance remains unverified. |
| MAX GOVERNANCE | `docs/releases/MAX-CHESS-R1-QUALIFICATION.md` | R1 qualification plan and BP-01–BP-09 gates; not release approval. |

### MAX-CHESS R1 open gates mapped to assignments

Source of truth: `docs/releases/MAX-CHESS-R1-QUALIFICATION.md`, section 6 (Phase 2 reports 0 of 4 gates closed).

| Open gate | Assignment | Current disposition |
|---|---|---|
| Native WebGL2 / physical desktop and mobile hardware | WF-CHESS-01 (MAX AI) + WF-CHESS-07 (MAX GOVERNANCE); add device evidence to WP015.4 | OPEN / NOT VERIFIED. No physical-device evidence attached. |
| Production identity and authorization | WF-CHESS-03 (MAX SECURITY) | BLOCKED / NOT VERIFIED until intended host/revision, staff/guest matrix, role/session/origin/expiry/revocation/cleanup evidence passes. |
| Worker/D1 isolated binding, schema/ledger and rollback guard | WF-CHESS-06 (MAX INTERNET) + WF-CHESS-03 (MAX SECURITY) + WF-CHESS-07 (MAX GOVERNANCE) | BLOCKED / NOT VERIFIED. Migration remains unauthorized; first reconcile the target and test in isolation. |
| Historical review timeout original evidence or controlled replacement | WF-CHESS-07 (MAX GOVERNANCE) | OPEN / NOT VERIFIED. Preserve original-cause versus replacement-evidence distinction. |
| Cloudflare staging authorization error 7403 and unidentified target | WF-CHESS-06 (MAX INTERNET) | BLOCKING PREREQUISITE. Resolve authorization and attest the exact account, Worker name, config, preview URL and candidate revision before treating any Worker as this candidate. |

### Cloudflare target reconciliation

The inspected deployed resource is Worker `max-portal1` in Cloudflare account `3967f13e9c6ce899f4e177c113734a1e`, deployment `b93a590a-55f1-4563-a37e-dc0b30ee86af`, version `55f2c242-74ba-496d-b4ae-9e3c1f0134e7`. Its workers.dev endpoint is disabled; logs and traces are disabled. This proves only that this resource exists in that account.

The root `wrangler.toml` at the repository baseline names Worker `max-portal` and targets legacy account `99960cd7f2ea8da54f2a37fa3d8beda3`. No verified mapping currently connects that configuration to the inspected `max-portal1` resource. Therefore the latter must not be described as a deployed MAX-CHESS candidate. Candidate deployment remains UNVERIFIED pending authorized target reconciliation.

### Review revision reconciliation

- CodeRabbit review #6583691757 reviewed PR #4 commit `4d0b001` and produced four minor actionable findings. It did not cover the later CIEB documents or latest register revisions.
- Codex review #6583708780 reviewed commit `626fbd8` and produced three actionable findings. It did not cover the later CIEB documents or latest register revisions.
- The current PR head must receive fresh reviews after the corrections in this section. A previous review is not inherited by later commits.


### ICV project-orchestration source evidence (expanded)

- `apps/worker/src/index.ts` calls `withEmbeddedProjectICV` for fetch and scheduled execution.
- `apps/worker/src/embedded-project-icv.ts` exposes the embedded executor only when the relevant feature flags and provider configuration pass.
- `apps/worker/src/project-orchestration.ts` claims governed project steps, checks active ICV registrations, records inputs/events, calls the private executor binding and keeps results in review pending Governor approval.
- `apps/worker/src/project-icv-gateway.ts` validates project/step/assignment/ICV identity, dependency inputs, lease and Governor session, applies provider/billing controls, and persists an idempotent operation receipt.
- `tests/integration/project-icv-gateway.spec.ts` and `tests/integration/project-orchestration.spec.ts` exercise the executor and sequential multi-ICV workflow using synthetic test fixtures. These are integration-test source artifacts; this session did not execute them.
- `icvs/max-layer.ts` defines a five-step plan, but its capability types reuse analysis, research, writing and review. It is not the five distinct ICV role prototype Architect, Researcher, Market, Risk and Synthesiser.
- `apps/worker/d1/runtime-icv-seed.sql` defines four initial ICVs: `research-icv` active; `analysis-icv`, `writer-icv` and `review-icv` inactive. This seed is not evidence those records were applied to a currently deployed target.
- `wrangler.project-icv.toml` defines a separate `portal-project-icv-executor` target with `workers_dev=false` and a legacy D1 reference. Root `wrangler.toml` defines Worker `max-portal` in a different legacy account. The Cloudflare connection used in this work could not find `max-portal`; it could inspect only `max-portal1` in the new account. Therefore production activation of the project-ICV path is UNVERIFIED.


## 13. MAX-CHESS CIEB five-ICV pilot branch

A separate experimental branch now contains the first five-role MAX-CHESS ICV adapter and CIEB coordinator:

- Branch: `wp015-10-2/cieb-five-icv-prototype`
- Draft PR: `https://github.com/openportalmax1/max-portal1/pull/5`
- Latest assessed source revision at this register update: `a6150f79958ed81acc8d0efb630fc262c5f96959`
- Runtime identities: Architect, Researcher, Market, Risk and Synthesiser.
- Source components: `apps/worker/src/icvs/mesh/` and `apps/worker/test/icv-mesh.test.ts`.
- Adapter maps five identities to the existing `ICVRegistry` and `ICVExecutionService`; registration leaves them in `registered` state and does not auto-activate or deploy them. A synthetic test now exercises a full five-lane run after explicit lifecycle transitions and trusted-handler binding; this test has not yet been executed.
- Coordinator supports four concurrent analysis lanes, synthesis, immutable run-scoped memory snapshots across sequential tasks, lane visibility, provenance checks, provider-reported token/compute/tool usage, cumulative immutable handoff traces and returned memory audit records.
- This is a handler-injected prototype, not five live model agents. No D1 registration, deployed handler binding, runtime execution trace or comparative benchmark is verified.
- All automated tests and Worker strict typecheck remain unexecuted. Cloudflare Pages/Marketplace build command passed, but preview failed with authentication error 10000 because root Wrangler config targets a different legacy account; no preview was created. The same `npm ci` summary reported 7 vulnerabilities (1 critical, 4 high, 1 moderate, 1 low); detailed package/advisory triage remains open.
- CIEB experiment design: Stage A 10 matched tasks × 1 repetition × 4 arms = 40 smoke-test runs; Stage B 100 matched tasks × 3 repetitions × 4 arms = 1,200 confirmatory runs. Arms: Generic-25, Generic-100, Specialist-5, ICV-5. No comparative runs have started.

**Workforce disposition:** FIVE-ROLE CIEB IMPLEMENTATION CANDIDATE / RUNTIME ADAPTER SOURCE PRESENT / NOT ACTIVATED / NOT EMPIRICALLY VALIDATED. This does not change the ten specialist-domain statuses or imply that the full MAX// workforce is operational.
