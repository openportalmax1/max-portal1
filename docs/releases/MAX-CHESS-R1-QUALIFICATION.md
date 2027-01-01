# WP015 — MAX-CHESS R1 Release Qualification

**Programme:** MAX-CHESS First Release  
**Release candidate:** MAX-CHESS R1 — Global Chess Platform: Foundational Release  
**Baseline repository:** `openportalmax1/max-portal1`  
**Baseline branch:** `main`  
**Baseline commit:** `e73836fa8880ac716a4470d54029dd8d0742f16d`  
**Status:** QUALIFICATION PLAN — NOT A RELEASE APPROVAL  
**Research asset:** MAX-QGA Distortion System `PROJECT_MC-001_MAXQGA`, V1.0, 2026-10-16

## 1. Purpose and governing rules

Qualify the recovered MAX-CHESS product for a controlled first release while preserving repository lineage, product boundaries, research provenance and the existing release evidence.

Apply the programme rule: **assess first, integrate second, assimilate third**. Do not overwrite historical branches, merge an unqualified candidate, run migrations, change production configuration or deploy without the separately required authority.

The product must be designed and presented as an elite, premium chess experience. Premium means demonstrably excellent usability, visual craft, responsive behaviour, accessibility, reliability and trustworthy feature claims—not merely decorative styling or unsupported performance claims.

## 2. Q5+ benchmark-parity source and status

This qualification plan adopts the *method* of the recovered MAX benchmark-parity Q5+ work as a candidate assessment framework:

- Source repository: `openportalmax/max-autonomous-software-factory`
- Source branch: `coderabbit/q5-plus-enhancement/0a91d1ca`
- Relevant commits: `1617d1b56f79ea1882d8caf61e62d2622fac5b9a` and `272910e206dedd050aa8b95e8d58100d0bff30e8`
- Source register: `config/benchmark-parity.json`
- Source method: `docs/standards/benchmark-parity.md`

**Authority limitation:** that source labels the register `PROPOSED_INTERNAL` / internal pilot. It does not activate thresholds, confer release approval or establish external conformity. This document adapts its nine benchmark dimensions to MAX-CHESS R1; it does not silently promote the candidate register into a formally adopted MAX standard. MAX-STANDARDS / the authorized methods steward must confirm the applicable profile, target-specific thresholds, editions and normative status before any formal conformity claim.

The parity principle is equal rigor, not identical numerical budgets for unlike workloads. Missing evidence, skipped tests, unapproved applicability or absent thresholds remain UNVERIFIED. A skipped check never counts as a pass.

## 3. Product scope and truthful feature boundary

R1 qualification is centred on the recovered customer-facing chess product:

- PLAY: local playable chess using the existing chess rules dependency.
- REVIEW: game replay, position inspection, FEN/PGN and descriptive review functions that are actually present and tested.
- 3D: existing spatial board, with browser fallback and real-hardware WebGL2 evidence treated separately.
- ACADEMY: only the training/repertoire material and drill flows demonstrated in the candidate.
- ARENA: only tournament/competitive workflows that pass end-to-end acceptance.
- PROFILE / account persistence: only after customer identity, ownership, isolation, session and lifecycle controls pass.
- MAX-QGA: V1.0 experimental research framework and archive integration, clearly separated from a validated production engine.

R1 must not imply engine-ranked play, validated MAX-QGA strength, measured psychological traits, persistent cross-account archives, proven training outcomes or fully operational multiplayer unless those capabilities are independently demonstrated.

The MAX-QGA V1.0 archive is classified as an **Experimental Repertoire Framework / Tier C**, with engine and database validation pending. Preserve its 17-node inventory, manifest, dependencies, integrity record, novelty ledger and open validation work. Do not rewrite its certification as empirical engine certification.

## 4. Q5+ benchmark-parity gates adapted to MAX-CHESS

| ID | Dimension | MAX-CHESS R1 qualification evidence | Failure disposition |
|---|---|---|---|
| BP-01 | Reproducibility and provenance | Exact source commit, dependency lock, build/runtime versions, release artifact inventory, SHA-256 digests, reproducible build record and preserved source lineage. | Candidate identity or artifact mismatch blocks release. |
| BP-02 | Architecture and interfaces | Reviewed component/dependency map; explicit boundaries among Marketplace, Worker, Portal, identity, chess rules, review, research and MAX-QGA; pinned contracts and compatibility tests. | Disallowed dependency direction or unreviewed contract breaks block release. |
| BP-03 | Implementation quality and experience | Requirement-to-test trace; legal move and game-state tests; replay/FEN/PGN integrity; browser/device matrix; keyboard, touch, screen-reader and contrast evaluation; documented UX review. | Any unresolved blocking defect or unqualified critical journey blocks release. |
| BP-04 | Security and integrity | Threat review; guest/customer/staff separation; authorization and denial tests; session renewal/expiry/revocation; origin policy; input bounds; dependency and secret handling; customer data isolation. | Any unresolved critical/high security or access-control finding blocks release. |
| BP-05 | Performance | Approved target-specific budgets; measured startup, interaction, move response, board render/frame timing and API latency; p50/p95 and sample methodology; declared devices, browser, workload and concurrency. | Missing approved budget or missing representative evidence remains UNVERIFIED. |
| BP-06 | Stability and recovery | Interrupted save/replay recovery, context-loss restoration, session recovery, idempotency and duplicate-side-effect tests, state integrity and rollback rehearsal. | Data corruption, duplicate committed action or recovery outside approved RTO/RPO blocks release. |
| BP-07 | Engineering complexity | Changed-module inventory, dependency graph, cycle checks, per-function complexity distribution and fan-out deltas using pinned analyzers and language-specific budgets. | Prohibited cycles or unexplained complexity regressions require correction or approved exception. |
| BP-08 | Resource utilization | CPU, memory, GPU where supported, Worker limits and asset sizes measured under declared target workload with capacity/headroom evidence. | Resource limits or headroom not demonstrated remain UNVERIFIED. |
| BP-09 | Operations and evidence governance | Release runbook, accountable owners, review decisions, retained evidence digests, incident/rollback procedure, staging/production separation and release manifest. | Missing accountable approval, evidence lineage or rollback readiness blocks release. |

For each applicable benchmark, record: profile/revision, target, owner, exact requirement, approved threshold, applicability decision, command/tool/version, environment, workload, raw result, sample count, evidence reference and digest, reviewer and disposition. Keep product evidence distinct from infrastructure evidence.

## 5. Elite and premium design acceptance

The design review must evaluate the complete customer journey, not isolated screenshots.

### Visual and interaction quality
- Deliberate visual hierarchy, restrained typography, coherent spacing and consistent component behaviour.
- Chessboard and pieces must remain the focal point; coordinates, legal-move cues, selection, last move, check, captured pieces and clocks (where supported) must be legible without visual clutter.
- 2D and 3D experiences must feel like one product, with intentional transitions and a reliable accessible fallback.
- Analysis and review surfaces must make the position, move, evidence and interpretation distinguishable.
- No placeholder copy, dead controls, misleading badges, broken routes, empty states without explanation or unfinished loading/error states.

### Responsive and accessible quality
- Verify physical mobile touch targets, orientation, safe areas and board sizing; verify desktop keyboard and pointer flows.
- Provide visible focus, semantic controls, meaningful labels, contrast checks, screen-reader announcements for essential state changes and reduced-motion support.
- Use WCAG 2.2 as a reference for applicable web accessibility evaluation; do not claim conformance without the required evaluation.
- Test low capability, WebGL absence, context loss and restoration; preserve a usable non-WebGL route.

### Product coherence
- Every feature label must match the capability actually available in R1.
- Explain experimental MAX-QGA status in the product interface and research materials.
- Keep customer-facing product language premium, precise and evidence-based.
- Do not imitate competitor branding or imply feature parity without testing.

## 6. Existing release blockers carried forward

The existing MAX-CHESS Phase 2 record reports **0 of 4 gates closed**. These remain open until new, attributable evidence and independent disposition are recorded:

1. **Native WebGL2 / hardware:** non-skipped physical desktop GPU and physical mobile evidence, including rendering, camera, touch/orientation and context recovery.
2. **Production identity and authorization:** intended host/revision, guest policy, two authorized staff actors and a fresh guest; independently reviewed role, session, origin, expiry, revocation and cleanup tests.
3. **Worker/D1:** attested isolated database and binding, schema/ledger reconciliation, explicit migration/test authorization, rollback-guard evidence and retained test results.
4. **Historical review timeout:** original evidence or a formally accepted controlled replacement; preserve the distinction between replacement evidence and proof of the original cause.

Also reconcile the known Cloudflare staging authorization error 7403 and identify the exact new-account deployment target. A build, PR merge, local browser pass or existing Worker resource is not proof of a deployed MAX-CHESS application.

## 7. CodeRabbit review operating contract

CodeRabbit is the first-line automated reviewer and coding-assistant partner for this WP. It is expected to:

1. Review each scoped PR against this document, repository architecture authority and the relevant Q5+ benchmark dimensions.
2. Identify correctness defects, security/privacy risks, dependency and architecture violations, accessibility gaps, performance regressions, missing tests, weak evidence and inaccurate product claims.
3. Prioritize findings by severity and explain impact, affected paths and reproducible conditions.
4. Propose minimal, testable corrections and targeted regression tests; do not silently broaden scope or rewrite unrelated modules.
5. Re-review each correction and identify unresolved findings.
6. Keep review findings separate from human QA, MAX-STANDARDS decisions, security approval, release-owner authorization and deployment acceptance.

**Review execution must be evidenced.** The repository configuration enabling automatic reviews is not proof that CodeRabbit actually reviewed a PR. If automatic review is skipped or unavailable, request a manual review through the supported CodeRabbit workflow and retain the resulting review/task reference. No PR is accepted solely because a bot is configured or a summary exists.

The CodeRabbit configuration currently uses an assertive profile and enables automatic PR reviews. Prior repository evidence indicates automatic reviews may be skipped on repositories below the service's star threshold; therefore verify an actual review event for this release branch.

## 8. Execution sequence and release gates

| Sequence | Work | Exit condition |
|---|---|---|
| 015.1 | Recover exact source, branch lineage, release candidate and historical evidence | Signed-off source/commit/artifact inventory; originals preserved. |
| 015.2 | CodeRabbit architecture and code review | Actual review reference, findings register and dispositions. |
| 015.3 | Correctness, build, typecheck and automated regression | Exact commit has passing recorded checks; no unexplained skips. |
| 015.4 | Premium UX, accessibility and device qualification | Desktop/mobile/browser evidence and reviewed defect disposition. |
| 015.5 | Security, identity, Worker and D1 qualification | Scoped authorization and independently reviewed control evidence. |
| 015.6 | MAX-QGA V1.0 research integration | Archive provenance and experimental labels preserved; no unsupported engine claims. |
| 015.7 | Staging deployment qualification | Authorized deployment to the correct isolated target and hosted verification. |
| 015.8 | Independent release acceptance | All applicable blockers closed or explicitly excluded from R1 with approved rationale; named release owner signs. |
| 015.9 | R1 release | Versioned release record, hosted URL, feature availability statement, rollback plan and operational handoff. |

No production deployment, database migration, branch merge or public commercial transaction is authorized by this plan alone.

## 9. Required reporting format

Every WP015 report must state:

- Current source commit and candidate artifact digest.
- Branch/PR and CodeRabbit review reference.
- Automated test/build/typecheck results, including skips and environment.
- BP-01 through BP-09 status: PASS / FAIL / PARTIAL / BLOCKED / NOT APPLICABLE (with rationale).
- Open defects and severity, owner and evidence reference.
- UX/accessibility/device results.
- Security and identity disposition.
- Cloudflare target, deployment ID and hosted verification, if any.
- MAX-QGA version, archive digest, research status and product-facing claims.
- Release decision: GO / CONDITIONAL GO / NO-GO, signed by the authorized owner.

**Current disposition:** PLAN ESTABLISHED; PRODUCT RELEASE NOT YET QUALIFIED. The source baseline is identified, but current CI, CodeRabbit review, physical-device qualification, production identity, Worker/D1 and staging deployment evidence must be obtained for the exact candidate before R1 can be approved.
