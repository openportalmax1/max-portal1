# WP012-R7 — BEEMAX and Gemini Architecture Recovery Inventory

**Version:** 0.1  
**Assessment date:** 2027-01-01  
**Status:** ACTIVE — initial repository-side recovery completed; external Gemini archive still outstanding  
**Repository baseline:** `openportalmax1/max-portal1`, branch `main`  
**Recovered source anchor:** `119def3c2ec88cd6b2b7a22d5e997961d1088a1a`  
**Original source branch recorded by recovery evidence:** `coderabbit/modular-beemax-configs/17509167`

## 1. Objective

Recover and preserve existing BEEMAX, cognitive architecture, model, memory, adaptive-learning, consciousness/subconsciousness, engine and dependency work before deciding what must be reconstructed.

This report distinguishes repository evidence from external Gemini material that has not yet been exported or inspected. No missing external work is declared permanently lost.

## 2. Executive findings

1. A BEEMAX alpha-pilot Git bundle is preserved in `MAX-recovery-001/recovery-bundles/beemax-alpha-pilot.bundle`. The December 2026 recovery report records it as recovered and verified, with complete Git history and original commit/tree matching. This assessment inspected the recorded verification evidence and source files at the recorded commit; it has not independently rerun `git bundle verify` in a fresh local repository.
2. The recovered alpha branch contains an eight-file modular configuration/charter addition: one README, six YAML files and one pilot charter.
3. The alpha configuration files explicitly state that they are **not loaded by the runtime**. They are proposed pilot rules, not active enforcement.
4. The repository contains a separate BEEMAX model research prototype, a proposed owned-foundation-model direction, a CPT/SFT/GRPO training and evaluation pipeline, a private vLLM adapter design, Worker model gateway, memory graph/consolidation code, D1 memory/workflow/research migrations and governed workflow/research orchestration.
5. The model documentation explicitly says the tiny decoder prototype is not a capable foundation model; no trained checkpoint or training corpus is supplied in the inspected source. The pipeline is a documented route, not evidence that a full training run or production model deployment occurred.
6. The existing research runtime is documented as a demonstration that stores an empty labelled result and performs no web research. Production research is disabled by default; live source integration is not established.
7. The repository has a `FUTURE/consciousness/` directory and a `MAX-ARCHITECTURE/memory/` directory containing only `.gitkeep` at the inspected source anchor. This does not prove that the original consciousness/subconsciousness work is absent from Gemini, Copilot, another repository, or another archive.
8. A separate cognitive-memory provenance implementation and its publication handoff are preserved. It covers owner-scoped turn attribution, replay receipts, durable memory IDs and source-message provenance. Its historical verification claims must be revalidated against current CI before relying on them as current acceptance evidence.
9. No file inspected establishes that the recovered repository work originated in Gemini. The external Gemini account archive remains a distinct recovery source and must be imported before source attribution or completeness can be established.

## 3. Recovered artifact register

| ID | Artifact | Evidence / location | Assessment |
|---|---|---|---|
| R7-001 | BEEMAX alpha bundle | `MAX-recovery-001/recovery-bundles/beemax-alpha-pilot.bundle` | Preserved; historical bundle verification recorded |
| R7-002 | Original alpha branch commit | `119def3c2ec88cd6b2b7a22d5e997961d1088a1a` | Exact commit, parent and tree recorded |
| R7-003 | Alpha file inventory | `MAX-recovery-001/evidence/beemax-alpha-pilot.files.txt` | Eight paths identified |
| R7-004 | Alpha verification receipt | `MAX-recovery-001/evidence/beemax-alpha-pilot.verify.txt` | Complete history and commit/tree details recorded |
| R7-005 | Alpha charter | `MAX-recovery-001/evidence/beemax-charter-at-119def3c.md` | Evidence-first MAX-MEDIA pilot; not full BEEMAX foundation specification |
| R7-006 | Configuration | `config/beemax/*.yaml` at recovered commit | Proposed, not runtime-loaded |
| R7-007 | Foundational architecture draft | `docs/architecture/beemax-foundational-architecture-v0.1.md` | Conceptual hierarchy and missing-engine specification |
| R7-008 | Foundation-model direction | `docs/architecture/beemax-foundation-model.md` | Owned model goal and delivery sequence; no production weights |
| R7-009 | Model prototype | `services/beemax-model/` | Small decoder/tokenizer/training prototype; not production-capable |
| R7-010 | Training pipeline | `services/beemax-model/PIPELINE.md` | CPT/SFT/GRPO design, data approvals, lineage, held-out benchmark and vLLM serving |
| R7-011 | Model adapter/gateway | `apps/worker/src/beemax-model-gateway.ts` and `services/beemax-model/serve/` | Code-level integration boundary; live host/configuration not established |
| R7-012 | Memory graph and consolidation | `apps/worker/src/bemax/memory-graph/`, `memory-consolidation/` | Implemented code paths; production data and end-to-end hosted qualification not established |
| R7-013 | Cognitive memory provenance | `docs/bemax/CHAT-TURN-PROVENANCE.md`, `MAX-COGNITIVE-002-publication-handoff-bb115af.md` and related source | Preserved implementation and historical test report; current CI recheck required |
| R7-014 | Research/workflow runtime | `apps/worker/src/routes/research-runtime.ts`, `research-execution.ts`, `runtime/workflow-engine/`, `docs/engineering/RESEARCH_RUNTIME_V1.md` | Existing governed workflow code; research runtime explicitly demo-only |
| R7-015 | Consciousness architecture source location | `FUTURE/consciousness/` at recovered source anchor | Empty placeholder only; external source recovery required |
| R7-016 | MAX architecture memory source location | `MAX-ARCHITECTURE/memory/` at recovered source anchor | Empty placeholder only; do not infer permanent loss |

## 4. Alpha configuration: contents and status

The recovered branch adds:

- `config/beemax/README.md`
- `config/beemax/executors.yaml`
- `config/beemax/governor.yaml`
- `config/beemax/marketplace.yaml`
- `config/beemax/research.schema.yaml`
- `config/beemax/research.yaml`
- `config/beemax/workflows.yaml`
- `docs/engineering/BEEMAX_ALPHA_PILOT_CHARTER.md`

The configuration proposes executor registration/health checks, Governor stage gates, source catalog tiers, research quotas, citations, retry policy, workflow stage ordering and project-history preservation. The README expressly says the Worker and workflow engine do not load these files and that the schema is not wired into runtime validation. Therefore these settings must not be represented as active production policy.

The charter proposes an evidence-first MAX-MEDIA Harmony pilot. It identifies executor, research-source and scheduled-recovery verification as prerequisites. The charter itself says live execution, authorization, persistence recovery and the pilot were unverified at its baseline.

## 5. Existing implementation map

### 5.1 Reasoning and provider boundary
- BEEMAX/BEMAX routes use provider adapters.
- The MAX-LLM facade is a provider router, not a trained model.
- The local provider can call an OpenAI-compatible endpoint.
- The dedicated BEEMAX model gateway expects configured origin and token and fails closed when missing.

### 5.2 Memory
- D1-backed memory graph and conversation memory consolidation exist in source.
- The recovered cognitive-memory work anchors consolidation to an owner-scoped user message and records durable IDs/receipt mappings.
- Historical notes explicitly distinguish provenance from factual validation: storing a statement and its source does not establish that the statement is true.
- Retrieval, retention propagation, cross-owner isolation and hosted restart behavior require current tests and acceptance evidence.

### 5.3 Model development
- A small byte-tokenized decoder and checkpoint format exist as a research prototype.
- The intended owned-model direction requires versioned weights, tokenizer, training lineage and controlled inference runtime.
- The documented pipeline uses authorized event and approval exports, immutable dataset manifests, CPT/SFT/GRPO, held-out baseline comparison and a local vLLM serving adapter.
- Training compute, licensed base weights, authorized corpus, trained candidate checkpoint, reproducible benchmark results and production serving are not established by the inspected files.

### 5.4 Research and workflow
- Workflow state machine, Governor approvals, research runtime routes, execution leases and source adapters exist in code.
- The inspected research runtime document explicitly labels the current executor as demonstration-only, with empty results and no live search.
- Production research mutations require a staff JWT and explicit enablement; the checked-in default is disabled.
- A curated source service has no approved catalog or deployed binding by default.

## 6. Architecture gaps and dependencies

| Area | Existing evidence | Missing qualification / dependency |
|---|---|---|
| BEEMAX foundational cognition | Conceptual architecture and provider/runtime code | Reconciled, versioned foundation specification and end-to-end tests |
| Owned foundation model | Prototype and training/serving pipeline | Approved base license, dataset, compute, actual checkpoint, held-out evaluation and model promotion |
| MAX-LLM | Provider facade and routing | Confirm Tier 2 contract, schema-bounded reasoning and integration tests |
| MAX-DNN | Not established by this recovery set as a dedicated deployed service | Recover original neural/pattern engine work and define adapter contract |
| MAX Solver | Role specified in MAX// architecture | Recover implementation and prove deterministic independent verification |
| Relational memory | Graph, consolidation, D1 schema and provenance | Validate causal/contextual retrieval, retention, replay, permissions and restart behavior |
| ICV identity continuity | Identity and lineage foundations exist elsewhere in repository | Reconcile with canonical Identity-Coordinated Virtualization requirements and prove across lanes |
| Consciousness/subconsciousness | Empty repository placeholder at this anchor | Recover Gemini/Copilot source material; classify scientific, conceptual and software layers |
| Adaptive learning | Training pipeline proposal | Recover learning-loop specifications and demonstrate governed, traceable updates |
| Empathic interpretation | Five dimensions specified in MAX// project context | Define observable inputs/outputs, boundaries and evaluations; do not claim subjective experience |
| Research engine | Demo workflow and source interface | Live authorized source provider, source validation, quotas, Governor approval and deployment |
| Deployment | Separate Wrangler configs and Worker gateway | Verify actual service bindings, credentials, model host, compute and environment |

## 7. Recovery and integration rules

1. Preserve original bundle and branch lineage.
2. Do not merge or overwrite the recovered bundle merely because a newer specification is being written.
3. Keep original, reconstructed and replacement artifacts separately identified.
4. Re-run bundle verification and inspect its complete Git history in an isolated repository before extracting or integrating files.
5. Compare the recovered branch with current main by file and behavior; avoid duplicate implementations.
6. Do not enable research production flags, provision model compute, publish weights or route production traffic during this inventory phase.
7. Do not treat a model training recipe, tiny prototype, synthetic test, or code presence as evidence of a capable production model.
8. Import the user's Gemini Takeout archive and any Copilot exports when available. Inspect the archive and record source metadata before attributing or reconciling artifacts.

## 8. External Gemini recovery dependency

The connected ChatGPT environment has no confirmed dedicated Gemini-account connector. The user should export the relevant Google account data through Google Takeout, including Gemini Apps activity and Gems where available. The exported archive can then be uploaded to this project for inventory and source-level analysis. Do not request account passwords, API keys or private tokens in chat.

Until that archive is inspected, WP012-R7's external Gemini source inventory remains open.

## 9. Immediate next actions

1. Retrieve and independently verify the BEEMAX alpha bundle in a clean isolated Git repository.
2. Compare its eight-file addition against current main and record exact surviving implementation.
3. Inspect the full BEEMAX foundational architecture, memory, ICV and provider adapter contracts.
4. Recover and classify the MAX-COGNITIVE-RECONCILE bundle and MAX-COGNITIVE-002 source history without merging.
5. Obtain Gemini Takeout export and inspect Gemini Apps/Gems content; separately identify Copilot material if exported.
6. Build a cross-source provenance/dependency graph and map each recovered artifact into WP012-R3/R4/R5/R6.

## 10. Acceptance criteria

WP012-R7 is complete only when:
- repository artifacts and external Gemini/Copilot artifacts have source inventories and provenance;
- original bundles are independently verified and retained;
- duplicates, superseded versions, unresolved branches and dependencies are mapped;
- consciousness/subconsciousness, memory, adaptive-learning and model-engine materials are reconciled;
- the BEEMAX foundational integration plan identifies what to preserve, adapt, reconstruct or replace;
- all implementation claims are backed by current source or test/deployment evidence.

**Current disposition:** PARTIAL RECOVERY — substantial BEEMAX repository source recovered; Gemini archive not yet supplied; consciousness/subconsciousness source not yet located in inspected repository paths.
