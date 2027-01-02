# MAX// Flow 2 — Full Acceptance Register

**Status:** OPEN — evidence baseline and acceptance plan; not a certification  
**Track:** Flow 2 — MAX// platform and operating-environment reconstruction  
**Snapshot:** 2027-01-02 (UTC)  
**Primary repository:** `openportalmax1/max-portal1`  
**Baseline branch:** `main`  
**Scope boundary:** Independent of Flow 1's unified five-app revenue release

## 1. Purpose and release boundary

This register establishes the evidence required to bring the MAX// platform to full technical, operational, security, and release acceptance. It separates architecture intent, source implementation, automated verification, deployed configuration, runtime behavior, and human release authority.

Flow 1 remains responsible for the five-app revenue release and its required Digital Wallet integration. Flow 2 must not duplicate, delay, absorb, or claim completion of that work. Flow 2 may qualify shared platform interfaces and dependencies, but a shared interface is not proof that Flow 1's applications or revenue workflows are released.

MAX// LIVE is a later integrated operating milestone. It is not a substitute for the earlier five-app revenue release and is not certified by this register.

This document does not authorize a merge to `main`, a staging or production deployment, remote database migration, identity activation, payment or settlement activity, or public release.

## 2. Authority and terminology

Use the owner's current MAX// architecture as the target:

- **BEEMAX** — natural-language intent understanding and governed capability orchestration.
- **MAX Force** — generative impulse that transforms intent, rules, mood, and spatial constraints into governed instantiations.
- **MAX Reality** — authoritative ground truth, invariants, and persisted state.
- **MAX Sim** — isolated counterfactual simulation, stress testing, and reproducible evaluation.
- **MAX Virtual** — interactive rendering, hydration, and user-facing virtualization.
- **ICV** — Identity-Coordinated Virtualization; identity-bound coordination across governed virtualized execution.
- **Portal-OS1 / MAX Portal** — operating environment and operator-facing control surface.
- **MAX-CORE** — shared, platform-neutral contracts and runtime primitives.

Existing repository names, routes, schemas, bindings, and stored history must remain compatible until an explicit migration is approved and tested. The repository's existing BEMAX/BEEMAX and ICV/ICVS descriptions are not to be silently renamed or treated as equivalent. The active WP00 unresolved-decision register explicitly holds terminology and authority migration open (WP00-D04). Reconcile it with the owner's canonical terms before changing public APIs, database identifiers, or UI labels.

Architecture diagrams and roadmaps are design evidence only. They do not prove a component is implemented, connected, deployed, or operational.

## 3. Evidence rules

Every acceptance result must identify:

1. Repository, branch, full commit SHA, and relevant base SHA.
2. Workflow or command, run ID/URL, checked-out SHA, environment, and toolchain versions.
3. Pass/fail/blocked/not-run disposition, test counts, skipped tests, and failure output.
4. Artifact references and digests for logs, traces, screenshots, recordings, SBOMs, and reports.
5. Runtime target and resource identifiers, with secrets excluded.
6. Reviewer, decision owner, and approval record where a human decision is required.

A configured test is not a test result. A passing run on a previous commit is not evidence for the current candidate. A PR synthetic merge-commit result and a pushed candidate-head result must be recorded separately. A deployment dry run is not a deployed runtime. A Worker existing in Cloudflare is not proof that it is the intended application.

## 4. Live evidence snapshot

### 4.1 GitHub source and PR state

The connected primary working repository is `openportalmax1/max-portal1`. The observed `main` integration baseline is `84cfe903daf8fc238dc077580c93f3f229bd2aa9`.

At the time of this snapshot, PR #8 (`WP015.13 — MAX-CHESS Intelligence and Immersive Experience Qualification`) had candidate head:

`c69c7f7ac33e3fece7c4be72b2f3876496f95131`

The candidate branch is active and changed while it was being inspected. The SHA above is a snapshot, not a branch lock. Re-read the PR head before accepting any CI result.

Open PRs observed: #2, #4, #5, #6, #7, #8, and #9. PR #4 was non-draft; the others were drafts. None of these observations authorizes merging. PR #8 contains MAX-CHESS-specific qualification work; it is not a whole-MAX// acceptance certificate.

### 4.2 Exact-head CI snapshot

For the observed PR #8 candidate SHA above, GitHub Actions had triggered push and pull-request verification runs.

Push-event runs observed:
- Marketplace & MAX-CHESS CI — in progress.
- Dependency Security and SBOM — in progress.
- Cloudflare build/test, workspace typecheck, OpenAPI, catalogue integrity, MAX-CORE, and runtime E2E — queued.

Pull-request-event runs observed:
- OpenAPI checks — in progress.
- Dependency Security and SBOM — pending.
- Cloudflare build/test, workspace typecheck, catalogue integrity, MAX-CORE, Marketplace & MAX-CHESS CI, and runtime E2E — queued.

The combined commit-status endpoint returned no status contexts. These queued/in-progress states are not passes. A MAX-CORE check passed on a prior candidate SHA, but the branch subsequently advanced; that earlier pass does not satisfy the current-head gate.

### 4.3 Cloudflare infrastructure snapshot

The connected Cloudflare account currently lists one deployed Worker: `max-portal1`. Its workers.dev hostname is enabled; Cloudflare reports logs and traces disabled. The architecture inspection identifies it as the existing dashboard/template Worker, not proof that the reconstructed Portal-OS1 application is deployed.

The repository's Wrangler configurations target separate application names, including `max-portal`, `max-portal-staging`, `marketplace-staging`, and `portal-project-icv-executor-staging`. Do not conflate the dashboard/template Worker with these application targets.

Two staging Access applications are provisioned for Portal and Marketplace with owner-only allow policies and a one-time-PIN identity provider. This verifies the Access configuration objects, not successful protected application behavior.

Three staging D1 databases exist:
- `max-portal-staging-db`
- `max-marketplace-staging-db`
- `max-project-icv-staging-db`

The live D1 inventory reported zero tables in each. No staging application Workers were present in the Worker inventory. The production Wrangler configuration references `portal-os1-production4-db`, which was not present in the live D1 inventory. Production database provisioning and mapping therefore remain unverified and blocked.

### 4.4 MAX-CORE implementation boundary

MAX-CORE provides shared state, event, simulation, storage, runtime, adapter, and identity/registry contracts. Its documentation states that:
- state persistence is optional and supplied by the host;
- event delivery is synchronous and has no built-in network transport or replay history;
- simulation provenance currently resides in memory and must be archived with the exact model, initial state, and dependency versions for cross-run reproducibility;
- an identity is a data record; authorization and durable identity history belong to the host.

These are explicit implementation boundaries. They must not be represented as a complete MAX Reality persistence layer, distributed event system, durable simulation archive, or complete ICV authorization system without additional implementation and evidence.

### 4.5 MAX-CHESS-specific qualification

The WP015.14 document on PR #8 is an execution plan and gate register, not a completed qualification report. It records no runtime results and leaves exact-SHA CI, chess correctness, 3D physical-device behavior, accessibility, security/IP review, tester isolation, independent review, and release authority unaccepted or not executed. Original proprietary engine and first-generation intelligence sources remain unrecovered in the inspected evidence; MAX-QGA remains experimental pending its physical archive and empirical validation.

Those are MAX-CHESS R1 gates. They must remain distinct from the whole-platform Flow 2 gates below.

## 5. Flow 2 acceptance gates

| Gate | Acceptance requirement | Current disposition |
|---|---|---|
| F2-01 Source authority | Canonical repositories, branches, owners, source provenance, and newer-versus-historical implementation boundaries are recorded. | PARTIAL — multiple same-named repositories exist; authority reconciliation required. |
| F2-02 Architecture authority | Owner terminology, system boundaries, compatibility rules, and WP00 decisions are ratified without silently changing legacy contracts. | BLOCKED — WP00-D01 through D14 remain an active unresolved register; WP00-D04 is directly relevant. |
| F2-03 MAX-CORE | Shared contracts, type safety, storage boundaries, event semantics, simulation replay, and compatibility pass on one frozen candidate SHA. | PARTIAL — implementation exists; current candidate checks are not yet complete. |
| F2-04 BEEMAX / MAX Force | Natural-language intent produces a structured, bounded proposal; model output alone cannot authorize execution; confirmation and server-side policy checks are enforced. | NOT ACCEPTED — the command-plane document describes a first operational milestone, not a production certification. |
| F2-05 ICV | Identity lineage, capability resolution, activation, permissions, execution receipts, revocation, and audit are proven end to end. | PARTIAL — components exist; identity records alone do not establish authorization or a running ICV. |
| F2-06 MAX Reality | Authoritative state, invariants, persistence, migrations, integrity, audit history, backup, restore, and recovery are verified. | BLOCKED — staging databases have zero tables; production database mapping is not verified; MAX-CORE persistence is host-supplied. |
| F2-07 MAX Sim | Isolated execution, versioned models/inputs, deterministic replay, confidence, provenance, resource limits, and divergence checks pass. | PARTIAL — core simulation contracts exist; durable archive and end-to-end operational qualification remain open. |
| F2-08 MAX Virtual | Required scenes and interfaces render/hydrate correctly, remain state-consistent, and pass desktop/mobile, accessibility, performance, and recovery tests. | NOT ACCEPTED — physical-device and accessibility evidence is not recorded. |
| F2-09 Portal-OS1 / MAX Portal | Public customer and private staff surfaces remain separated; server-side roles, approvals, APIs, and navigation work end to end. | PARTIAL — architecture authority is defined; live staging application and end-to-end access evidence are absent. |
| F2-10 Infrastructure | Correct staging Workers, bindings, D1 schemas, Access enforcement, secrets, and environment isolation are deployed and verified. | BLOCKED — only the dashboard/template Worker is deployed; staging D1s are empty; application Workers are absent. |
| F2-11 CI and review | Required exact-head checks pass, current CodeRabbit/Codex findings are dispositioned, and branch protection enforces mandatory gates. | IN PROGRESS / NOT ACCEPTED — current candidate runs are queued or running; branch-protection enforcement is not verified. |
| F2-12 Security and privacy | Secret scanning, dependency/SBOM review, API authorization, staff/customer isolation, data minimization, logging redaction, and abuse controls pass. | NOT ACCEPTED — exact-candidate security workflow is running; full security review is not recorded. |
| F2-13 Operations | Monitoring, alerts, logs/traces, backup/restore drills, audit export, incident handling, rollback, and recovery ownership are proven. | BLOCKED — Worker logs/traces are disabled; backup/restore and production monitoring evidence are absent. |
| F2-14 Controlled acceptance | Supported features, tester cohort, data scope, device matrix, access expiry/revocation, support, and incident process are approved and tested. | NOT ACCEPTED — no tester release authority or complete physical-device evidence is recorded. |
| F2-15 Production release | Exact SHA is approved, production resources are correctly provisioned, migrations are certified, deployment gates pass, and post-deploy smoke/recovery checks succeed. | NO-GO — production D1 mapping is not verified and production release approval is not granted. |

## 6. Full acceptance exit criteria

MAX// Flow 2 may be marked **FULLY ACCEPTED** only when:

1. The applicable architecture and authority decisions are recorded, including terminology and ownership.
2. Every critical gate above has source-backed implementation evidence and a passing test or operational artifact on the same frozen candidate.
3. Staging applications are deployed to the intended Workers with verified bindings and non-empty, certified schemas.
4. Unauthenticated and unauthorized access tests prove default-deny behavior; owner/operator roles are tested at the server boundary.
5. MAX Reality persistence and recovery, MAX Sim isolation/replay, and MAX Virtual runtime behavior are demonstrated together through BEEMAX and Portal-OS1.
6. Security, dependency, privacy, accessibility, physical-device, observability, backup/restore, and incident-response reviews are complete.
7. Current independent review findings are resolved or explicitly accepted with documented rationale.
8. A named human release authority approves the exact candidate SHA and exact release scope.

**Production acceptance is a separate final promotion decision.** A fully accepted local or staging candidate is not automatically approved for production. Production deployment, remote migrations, identity activation, payments, and settlement remain prohibited until their respective approvals and safeguards are verified.

## 7. Flow 2 work-package sequence

- **WP002 — Evidence and Authority Baseline:** maintain this register; reconcile repository authority, source lineage, live infrastructure, and all acceptance evidence. Immediate deliverable: a versioned evidence ledger with current SHAs, run IDs, resource inventory, and blockers.
- **WP003 — Source and Architecture Reconciliation:** reconcile current implementations against owner-authoritative MAX// architecture; preserve newer implementations and historical source; resolve compatibility and naming decisions before migration.
- **WP004 — MAX-CORE and BEEMAX Vertical Slice:** qualify intent → proposal → explicit confirmation → server-side authorization → existing workflow execution → durable result/provenance → Portal visibility.
- **WP005 — ICV and Governance Acceptance:** qualify identity continuity, capability eligibility, scoped authorization, approvals, revocation, receipts, and audit.
- **WP006 — Reality / Sim / Virtual Acceptance:** qualify persistent ground truth, deterministic isolated simulation, and interactive rendering/hydration as one connected, recoverable system.
- **WP007 — Staging Infrastructure Acceptance:** provision and verify intended staging Workers, isolated D1 schemas, bindings, Access policies, secrets, migrations, smoke tests, and rollback evidence.
- **WP008 — End-to-End Operational Acceptance:** close exact-SHA CI, security, accessibility, physical-device, monitoring, backup/restore, incident, tester-scope, and release-owner gates; produce the final acceptance decision.

Do not reuse Flow 1's WP009–WP012 commercial release identifiers for this Flow 2 sequence.

## 8. Current decision

**MAX// Flow 2 is NOT YET FULLY ACCEPTED.** The architecture is substantial and the implementation contains meaningful foundations, but the live infrastructure and acceptance evidence do not support a production-ready or fully integrated claim.

The immediate controlling blocker is not a lack of architecture diagrams. It is the gap between the intended three-layer system and verified execution: current candidate CI is not complete, staging application Workers are absent, staging D1 databases are empty, production database mapping is not verified, and several architecture/ownership decisions remain open.

The next action is WP002 evidence-ledger closure, followed by WP003–WP008 in sequence. Keep Flow 1 independent throughout.
