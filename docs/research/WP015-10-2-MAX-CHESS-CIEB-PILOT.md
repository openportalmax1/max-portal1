# WP015.10.2 — MAX-CHESS CIEB Five-ICV Pilot

**Status:** Prototype implementation candidate; automated test/typecheck result pending.  
**Repository baseline:** `openportalmax1/max-portal1@84cfe903daf8fc238dc077580c93f3f229bd2aa9`  
**Branch:** `wp015-10-2/cieb-five-icv-prototype`  
**Product:** MAX-CHESS R1 — Global Chess Platform: Foundational Release.

## Mission 001

Produce a source-backed MAX-CHESS R1 architecture, commercial readiness and release-risk assessment using the same frozen repository snapshot for every experimental arm.

### Five distinct ICV identities

| ICV | Bounded remit | Required output |
|---|---|---|
| Architect | Product architecture, interfaces, system boundaries and dependency graph | Architecture map, integration plan, unresolved interfaces |
| Researcher | Source retrieval, provenance and factual verification | Claim/evidence ledger with repository path and revision |
| Market | Market, user, product packaging and revenue readiness | Commercial opportunity map with assumptions explicitly labelled |
| Risk | Security, privacy, delivery, legal, operational and technical failure analysis | Risk register, severity, mitigations and open gates |
| Synthesiser | Cross-lane integration, conflict detection and decision-ready synthesis | Integrated report, evidence accepted/rejected, conflicts and next actions |

The first four lanes execute concurrently. The Synthesiser receives their structured contributions and approved shared memory. No lane may claim another lane's identity.

## Experiment design

### Four comparison arms

1. **Generic-25:** 25 general-purpose agents.
2. **Generic-100:** 100 general-purpose agents as a scaling/coordination control.
3. **Specialist-5:** five role-specialist agents with the same five remits, but without identity-bound ICV governance and memory.
4. **ICV-5:** the five identities above, with governed task boundaries, provenance, permissioned memory, parallel analysis and synthesis.

The current branch implements only the ICV mesh coordinator and adapter to the existing ICV runtime. Generic and specialist baseline adapters must be implemented separately; do not manufacture comparative results from the ICV mesh alone.

### Stage A — harness and scoring smoke test

- 10 matched MAX-CHESS tasks, one repetition per task per arm.
- 40 planned task-runs (10 × 1 × 4).
- Purpose: validate instrumentation, adapter correctness, scoring rubrics and reproducibility; not to claim superiority.

### Stage B — confirmatory 100-task benchmark

- 100 frozen MAX-CHESS task instances, built from 10 categories × 10 pre-registered variants.
- 3 repetitions per task per arm across four arms.
- 1,200 planned task-runs (100 × 3 × 4).
- Same source revision, task specification, provider/model version, tool permissions, maximum token allowance and aggregate compute budget for all arms. Proposed starting cap: 100 compute units per task-run; agent count does not increase the cap.
- Randomised arm order within each task/repetition.
- Independent blinded scoring; report inter-rater agreement and adjudication.
- Preserve raw prompts, responses, tool traces, timestamps, token counts, compute accounting, memory events and scoring sheets.

### Initial task set

1. Reconstruct the MAX-CHESS R1 product and domain architecture from source.
2. Verify the 3D-first immersive product requirement against implemented source and tests.
3. Map chess rules, local game authority and proprietary engine integration status.
4. Qualify MAX-QGA provenance and empirical validation gaps.
5. Map account, session, guest and authorization release gates.
6. Map multiplayer, Worker, D1, Durable Object and deployment boundaries.
7. Qualify membership, marketplace, payment, entitlement and receipt readiness.
8. Map accessibility, WebGL2, physical-device and performance evidence.
9. Produce a dependency-ordered release remediation plan.
10. Produce a source-backed R1 GO/NO-GO assessment with explicit unknowns.

## CIEB measures

Capture raw measures before calculating scores:

- input/output tokens and model/provider identifiers;
- compute units using one predeclared accounting rule;
- tool calls, messages, handoffs and wall-clock duration;
- task completion, retries, failures and timeout;
- duplicate-work rate using a predeclared semantic overlap protocol;
- evidence coverage, source validity and unsupported-claim rate;
- memory reads/writes, provenance and cross-lane access;
- quality, novelty, robustness, feasibility and emergence (independent 0–100 rubrics);
- recovery and reproducibility.

Do not equate message count with quality or assume fewer messages are always better.

## BEQ v0.1

The historical proposal is retained as:

`BEQ = (Q × N × R × ES) / (Compute × Time)`

Implementation normalises Q, N, R and ES from 0–100 to 0–1. Compute and time are actual usage divided by the predeclared arm budget. Feasibility is reported separately as a release gate; it is not multiplied into BEQ in v0.1. Report all component scores and raw values alongside BEQ. BEQ is a proposed index, not a validated scientific metric. Freeze its definition before collecting confirmatory data; sensitivity analysis must accompany results.

## Implementation boundary

The code in `apps/worker/src/icvs/mesh/` provides injected five-lane handler contracts, four-lane concurrent execution, synthesis, immutable run-scoped append-only memory retained across sequential tasks in one arm/repetition (analytical lanes read shared records; Synthesiser reads all lane records), handler-reported provider usage, orchestrator-counted request/response messages, cumulative immutable handoff traces across sequential tasks, aggregate counts of records supplied to lanes (not individual read-event audit records), run-scoped task IDs, and a BEQ calculator. Reuse one mesh instance and one unique runId per arm/repetition; run tasks sequentially within that runId to preserve causal memory order. Do not share memory or traces across experimental arms. `runtime-adapter.ts` registers five distinct identities in the existing `ICVRegistry` and bridges handler execution through `ICVExecutionService`; execution still requires lifecycle state `deployed` and a trusted handler binding.  Individual memory-read events are not persisted: the returned trace records handoffs, not memory reads. Read-event tracing remains open, and aggregate memory-read counts are not an access audit. The test suite now includes a synthetic full five-lane run through that lifecycle and trusted-handler path, but automated tests and Worker strict typecheck have not yet been executed. The adapter does not call an LLM provider or connect to deployed D1 registrations. Hard execution timeout/cancellation is not implemented; budget/time overruns are detected after handler completion. Synthetic tests are not performance evidence.

The implementation must not write to production MAX-CHESS data, alter chess rules or claim MAX-QGA validation. It is isolated on a feature branch pending tests and review. No production deployment, migration or merge is authorised by this package.

## Acceptance gates

- Five explicit lane identities and capability boundaries.
- Concurrent analysis execution and mandatory synthesis.
- Provenance attached to evidence claims.
- No invented result on lane failure; partial/failed states preserved.
- Shared-memory access follows declared visibility policy.
- Usage, tool and timing instrumentation is complete and comparable.
- Equal-budget generic and specialist baseline arms exist before any comparative claim.
- Test suite passes and reviewer findings are resolved.
- Human MAX-STANDARDS and release-owner acceptance remains separate.


## Build and preview evidence

Historical Cloudflare Workers Builds record: build `2b3a118f-2653-4e66-8d71-da7019fb159b` ran for the earlier PR head `55aae0160f1f8b59caa14c96057c7fc1018551ff`; that SHA is not the later reviewed candidate:

- Dependency installation completed.
- The configured `npm run build` command completed successfully. Both Portal Pages and Marketplace build steps ran; the output included the Three.js/WebGL chess scene assets.
- The subsequent `npx wrangler preview` command failed before producing a preview because the root `wrangler.toml` account ID `99960cd7f2ea8da54f2a37fa3d8beda3` does not match the authenticated Cloudflare account `3967f13e9c6ce899f4e177c113734a1e`. Wrangler returned authentication error 10000.
- Build outcome for that earlier revision: **FAIL** at preview/deploy stage; **build command PASS**. No preview URL or deployment was produced.
- A later build record cited during review is associated with short revision `b8b88c4`; it also does not establish a preview result for the subsequently reviewed PR head `2b699060548cee2c3878efe6c98ca804dcfdcd1c`. No preview URL is verified for that reviewed revision.
- These build records do not run `npm test` or the Worker TypeScript typecheck; therefore the ICV coordinator tests and Worker strict typecheck remain UNVERIFIED.

This is the same class of target-account reconciliation blocker recorded in WP015.10. It must be corrected only through an explicitly scoped staging target/configuration; do not replace production or legacy account IDs blindly.


### Later build evidence (2027-01-01; source `b8b88c4`, not the currently reviewed revision)

Cloudflare build `0ae55756-02a8-4ce9-85f8-3bc4824d5bec` for source commit `b8b88c469293419627ee1388eaf76f226c645434` confirms:

- `npm ci` completed and reported **7 dependency vulnerabilities: 1 low, 1 moderate, 4 high and 1 critical**. The build log does not identify the affected packages/advisories; a full lockfile audit and reachability triage are required before release. Do not run blanket forced upgrades.
- `npm run build` completed successfully for Portal Pages and Marketplace.
- `npx wrangler preview` failed with Cloudflare authentication error 10000 because root Wrangler config targets account `99960cd7f2ea8da54f2a37fa3d8beda3`, while the authenticated connection is account `3967f13e9c6ce899f4e177c113734a1e`.
- Build outcome is FAIL at preview stage; no preview URL or deployment was produced.
- This configured build does not run the Worker strict typecheck or `npm test`; CIEB tests remain unexecuted.

The vulnerability count is a release-risk signal, not proof that all findings are exploitable in the deployed product. Obtain the detailed audit report, map direct/transitive dependency paths, assess runtime reachability and fix/mitigate each finding with lockfile-preserving changes.
