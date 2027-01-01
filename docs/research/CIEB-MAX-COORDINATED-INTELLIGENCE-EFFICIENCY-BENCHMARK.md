# MAX// Coordinated Intelligence Efficiency Benchmark (CIEB)

**Version:** 0.1 — Proposed internal experimental protocol  
**Date:** 2027-01-01  
**Owner:** MAX// research and governance  
**Status:** PROPOSED — NOT YET EMPIRICALLY VALIDATED

## 1. Purpose

CIEB tests whether identity-coordinated, specialist collaboration produces more useful, novel, robust and feasible work per unit of compute and elapsed time than alternative multi-agent arrangements.

The central hypothesis is:

> The principal scaling advantage may come from reduced duplicated work, faster convergence, better coordination, stronger synthesis and reusable, provenance-preserving knowledge—not simply from increasing the number of agents.

CIEB is derived from the original conceptual sports-media-network simulation and its five-ICV follow-up. Those illustrative results are preserved as hypothesis-generating examples only. They are not empirical findings, comparative product claims or evidence of BEMAX superiority.

## 2. Experimental arms

Every comparative study must define at least these arms:

| Arm | Configuration | Purpose |
|---|---|---|
| A — Generic Swarm | General-purpose agents with independently assigned subtasks and baseline coordination | Baseline for parallel generic-agent work |
| B — Specialist Team | A smaller team with explicit domain responsibilities and conventional coordination | Isolate the effect of role specialization |
| C — ICV Mesh | Identity-Coordinated Virtualization lanes with explicit role, context, provenance, shared-memory and synthesis contracts | Test the contribution of identity-coordinated architecture |

Agent/ICV count is not itself a performance measure. Keep the model/provider, available tools, mission, task inputs, maximum compute budget and scoring process as comparable as practicable. If any arm differs, disclose it and explain the confound.

**Architectural distinction:** ICVs are identity/context/permission/provenance-coordinated execution lanes, not workforce specialist units. A specialist unit may serve one or more ICV lanes; one ICV may invoke multiple specialist capabilities subject to policy. Do not conflate the five-ICV prototype with the ten MAX// specialist domains.

## 3. Five-ICV prototype

Initial roles for the first prototype:

1. **Architect** — decomposes mission, defines system boundaries and integration contracts.
2. **Researcher** — gathers evidence, checks source quality and records uncertainty.
3. **Market** — evaluates users, demand, competition, revenue and delivery economics.
4. **Risk** — challenges assumptions, identifies failure modes, security and governance constraints.
5. **Synthesiser** — integrates contributions, resolves conflicts, tracks provenance and produces the final deliverable.

Each ICV requires:
- stable identity and explicit remit;
- input/output contract and task ownership;
- permission scope and escalation rules;
- context and memory access rules;
- source/provenance references;
- handoff and conflict-resolution protocol;
- execution trace, resource accounting and result record.

The Synthesiser cannot silently overwrite unresolved disagreements. It must record alternatives, evidence strength, decision rationale and residual uncertainty.

## 4. Mission definition

Each run begins with a fixed mission card:

- Mission ID and version
- Problem statement and intended user
- Required deliverables and acceptance criteria
- Constraints, assumptions and exclusions
- Task difficulty and domain tags
- Source corpus and allowed external tools
- Compute ceiling and time ceiling
- Model/provider and configuration
- Random seed or deterministic replay information
- Scoring rubric and independent evaluators

Example initial mission: produce a qualified MAX-CHESS R1 subsystem plan, with source-backed architecture, security, 3D experience, test and commercial requirements. The task must be bounded enough that independent architectures can complete the same mission.

## 5. Controlled resource accounting

Record per run and per unit:
- input, output and total tokens where exposed;
- provider/model and pricing or compute-rate assumptions;
- tool calls, API calls and external service usage;
- messages and handoffs;
- wall-clock elapsed time and active processing time;
- retries, failures, timeouts and recovery work;
- memory reads/writes and retrieved-context volume;
- human interventions and review time;
- actual cost where available, otherwise clearly labelled estimate.

Do not claim a constant compute budget merely because a budget was configured. Record actual consumption and whether any arm hit its ceiling. A result that exceeds its resource budget is invalid for equal-budget comparison.

## 6. Metrics and operational definitions

All quality dimensions are scored on a 0–100 scale by independent evaluators using a pre-registered rubric. Normalize to [0,1] for composite calculations.

| Metric | Definition |
|---|---|
| Quality (Q) | Correctness, completeness, clarity and satisfaction of acceptance criteria |
| Novelty (N) | Useful non-obvious insight not already present in the source material or other runs |
| Robustness (R) | Resistance to changed assumptions, edge cases, adversarial review and failure conditions |
| Feasibility (F) | Technical, operational, legal, security and economic deliverability |
| Emergence (ES) | Quality of cross-role synthesis and useful system-level insight not attributable to isolated contributions |
| Redundancy | Duplicated effort or materially repeated outputs divided by total recorded effort/output units, with the counting rule fixed before the run |
| Convergence time | Time from task start until a stable, acceptance-ready solution is reached |
| Coordination efficiency | Useful accepted handoffs/information transfer relative to total coordination messages and effort |
| Reusable knowledge | Correct, provenance-backed outputs that can be retrieved and successfully reused on later tasks |
| Mesh coordination | Independent rubric score for coherence of shared plan, handoffs, conflict resolution and state consistency |

Emergence must not be inferred from agent count, output length or self-reported novelty. Evaluators should see anonymized outputs where possible and use a rubric fixed before scoring.

## 7. BEQ — Benchmark Efficiency Quotient

Preserve the proposed relationship:

`BEQ = (Q × N × R × ES) / (Compute × Time)`

For comparable measurement, use normalized factors:

- Q, N, R and ES are each converted from 0–100 to [0,1].
- Compute is actual resource consumption divided by the predeclared common compute budget.
- Time is elapsed time divided by the predeclared common time budget.
- Lower denominator values mean more efficient resource use; all ratios and caps must be reported.

Thus the normalized experimental form is:

`BEQ_norm = (q × n × r × es) / (c × t)`

**Important:** BEQ is a proposed composite index, not an established scientific standard. Because it is multiplicative, a near-zero factor can dominate the result; report every component and feasibility separately. Also report the raw resource metrics and confidence intervals. Do not compare BEQ values across studies with different normalization rules.

Feasibility is deliberately not hidden inside BEQ. It is a separate release gate: a high BEQ cannot compensate for an infeasible, unsafe, unlawful or unverified result.

## 8. Experimental procedure

1. Pre-register the mission, arms, configuration, budgets, scoring rubric and exclusion rules.
2. Freeze task inputs and source corpus for the comparison.
3. Randomize run order and use matched seeds/configuration where applicable.
4. Run each arm under the same mission and resource ceiling.
5. Preserve raw outputs, messages, tool traces, resource accounting and memory events.
6. Have independent evaluators score anonymized outputs; resolve evaluator disagreements using a declared process.
7. Calculate metrics and BEQ only after the raw dataset is complete.
8. Report failures, excluded runs, human interventions and missing instrumentation.
9. Repeat on new task families before making general claims.
10. Publish limitations and raw evidence sufficient for reproduction, subject to security/privacy controls.

## 9. Recommended staged programme

| Stage | Scope | Decision |
|---|---|---|
| 0 — Instrumentation | Verify identity, trace, resource, memory and scoring instrumentation | No benchmark claim until measurements are trustworthy |
| 1 — Prototype | 5-ICV mesh; small pilot across representative tasks | Validate contracts, trace quality and feasibility |
| 2 — Controlled pilot | A/B/C architecture comparison on 10 fixed tasks, with 3 repetitions per arm | Identify failure modes and variance |
| 3 — Full benchmark | 100-task suite, 3 repetitions per arm, subject to resource feasibility | Estimate performance across task families |
| 4 — Scale study | 5 → 25 → 100 → 1,000 lanes only when prior stage passes | Test scaling, coordination overhead and diminishing returns |

The staged pilot has 90 planned task-runs (10 tasks × 3 arms × 3 repetitions). The full benchmark has 900 planned task-runs (100 × 3 × 3). These are planned counts, not executed results.

## 10. MAX// application

CIEB is intended to be used in:
- MAX// software/build workflows;
- MAX-CHESS product and engineering qualification;
- BEEMAX orchestration and adaptive reasoning;
- ICV runtime and memory architecture;
- MAX VIRTUAL plugin and integration workflows;
- MAX QUANTUM, MAX FINANCE, MAX MARKET and other specialist research tasks.

For software engineering, acceptance criteria must include working tests, security and accessibility evidence, reproducible builds and verified runtime behavior—not merely persuasive plans or code volume.

## 11. Scientific and governance safeguards

- Conceptual simulations are labelled **ILLUSTRATIVE / HYPOTHETICAL**.
- No claim of BEMAX superiority over DeepMind, Anthropic or another real system without actual comparable implementations and controlled access to relevant measurements.
- No invented token counts, compute traces, message logs, model weights, latency or performance scores.
- Missing data is **UNMEASURED**, never silently scored as zero or pass.
- Separate observed results, estimates, model-generated judgments and human evaluations.
- Preserve provenance, model/version, prompt/configuration and task revision.
- Independent evaluation and repeatability are mandatory for strong claims.
- Security, privacy, legal and human-approval requirements remain hard gates.

## 12. Required report format

Every run report includes:
1. Executive result and claim strength
2. Mission and version
3. Architecture arms and exact configurations
4. Resource budget and actual consumption
5. Raw outputs and provenance
6. Metric table (Q, N, R, F, ES, redundancy, convergence, messages, reusable knowledge)
7. BEQ formula, normalization and calculation
8. Variance, uncertainty and failed runs
9. Independent evaluator details
10. Limitations, confounds and next experiment
11. Final disposition: CONCEPTUAL, PILOT, EMPIRICAL or INCONCLUSIVE

**Current disposition:** CIEB v0.1 is a proposed internal experimental protocol. The historical Run 001 and Run 002 values remain illustrative. No empirical BEMAX-vs-baseline result is established by this document.
