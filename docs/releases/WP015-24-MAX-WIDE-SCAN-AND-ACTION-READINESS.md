# WP015.24 — MAX// Wide Scan, Live-State Reconciliation and Action Readiness

**Date:** 2027-01-01  
**Repository:** `openportalmax1/max-portal1`  
**Branch:** `wp015-13/max-chess-intelligence-recovery`  
**Starting branch head:** `fe4995073dbef862a789fd0e3a1770c99a1f9a6c`  
**PR:** #8 (open, draft, unmerged)  
**Cloudflare account:** `3967f13e9c6ce899f4e177c113734a1e`  
**Connected identity:** `openportalmax1@proton.me`

## 1. Purpose and execution boundary

This work package performs a broad read-only reconciliation of the latest MAX// repository/PR, CI evidence, Cloudflare account resources, application deployment configuration and current release blockers. It updates the evidence ledger to the latest verified point and identifies the next executable work.

No Cloudflare resource was created, updated or deleted. No deployment, D1 migration, DNS/domain change, secret change, dependency change, PR merge or production/live-money operation was performed.

## 2. Current repository and PR state

- PR #8 remains **OPEN / DRAFT / UNMERGED**.
- Branch head at scan start: `fe4995073dbef862a789fd0e3a1770c99a1f9a6c`.
- PR base: `main`; recorded base SHA: `84cfe903daf8fc238dc077580c93f3f229bd2aa9`.
- The PR is mergeable according to the latest metadata response, but that is not release approval.
- PR workflow runs use GitHub's synthetic merge ref. The latest PR run log checked out merge commit `9927907cc39e41153c9b231c79193bc83c0102ed`, which combines candidate head `fe499507...` with the base. Do not label the synthetic merge SHA as the branch head.

## 3. Latest CI results

### PR-triggered candidate verification

| Workflow | Run | Result |
|---|---:|---|
| Catalogue integrity | 53175726343 | PASS |
| Workspace typecheck | 53175726455 | PASS |
| MAX-CORE checks | 53175726405 | PASS |
| Runtime demonstration E2E | 53175726353 | PASS |
| OpenAPI checks | 53175726555 | PASS |
| Marketplace & MAX-CHESS CI | 53175726326 | PASS |
| Cloudflare build, test and deploy | 53175726354 | PASS — build/tests/dry-runs and local D1 rollback tests |
| Dependency Security and SBOM | 53175726371 | FAIL — CycloneDX validation |

Cloudflare job detail:
- `npm ci`, typecheck, build, unit tests, OpenAPI lint/rules/runtime, root Wrangler dry-run, research-source/Exa/Project-ICV dry-runs, Playwright installation and E2E all passed.
- Local D1 migration rollback/reapplication tests passed.
- Production Worker deploy job was skipped by its main-branch and release-gate condition.
- Marketplace staging and production deploy jobs were skipped because this was a PR event.

### Push-triggered candidate verification

| Workflow | Run | Result |
|---|---:|---|
| Workspace typecheck | 53175719815 | PASS |
| Catalogue integrity | 53175719865 | PASS |
| Cloudflare build, test and deploy | 53175719812 | PASS |

The push-triggered Cloudflare run also passed build/tests/dry-runs and local migration rollback/reapplication tests. Production deployment was skipped. These results are candidate verification, not a deployed or hosted MAX// application.

## 4. Dependency security and SBOM — confirmed blocker

The PR security job checked out synthetic merge commit `9927907cc39e41153c9b231c79193bc83c0102ed`. Its lockfile SHA-256 was `53d152969133c74f9be2a7786f6feb4ae0af8e590e649ee60f8fc17dd4d52ff8`; npm lockfile v3 contained 467 package entries (including workspace entries).

Workflow run: `53175726371`  
Artifact: `18415342977`  
Artifact ZIP SHA-256: `8dd0e8f4ecc078d86f589fd10ffa344372dfd6409129703ed70555ec36afaebc`

Audit results:
- Full tree: **7 vulnerable package entries** — 1 critical, 4 high, 1 moderate, 1 low.
- Production-only: **1 low** finding — Hono. The seven full-tree entries must not be described as seven production vulnerabilities.
- CycloneDX generator `@cyclonedx/cyclonedx-npm@7.0.1 --validate` failed with `ERROR | cannot validate BOM.`
- Audit JSON and exit-code/stderr files were uploaded; the downloaded artifact contained no usable CycloneDX SBOM. The workflow's SBOM validation and critical/high release gate therefore remain failed/uncompleted.

Advisory/package detail from the artifact:
- `vite` 8.3.5 — critical, direct dev dependency; affected `>=8.3.0 <8.3.7`; GHSA-p4f5-76q4-ffq7.
- `hono` 4.13.23 — low, direct production dependency; affected `<4.13.26`; GHSA-fchq-xxfc-3c5m.
- `semver` 7.8.5 — moderate, transitive; affected `>=7.0.0 <7.8.6`; GHSA-rfgr-cjwv-66j6.
- `ws` 8.23.1 — high, transitive; four advisories GHSA-rx28-c24h-x234, GHSA-w7p6-25gg-jppr, GHSA-8862-65x6-997w and GHSA-25qv-j4h4-x525.
- `wrangler` 4.152.0 — high aggregate via Miniflare.
- `@cloudflare/vitest-plugin` 1.4.7 — high aggregate via Miniflare/Wrangler.
- `miniflare` 5.20261019.2-beta — high, transitive.

The audit's proposed automatic fix for `@cloudflare/vitest-plugin` is a major downgrade to `0.0.0`; it must not be applied blindly. No dependencies were changed. Remediation requires advisory/path review, supported patched versions, compatibility tests and a valid generated/validated SBOM.

## 5. Fresh Cloudflare account inventory

Read-only API inventory was repeated against the authoritative new account.

| Resource | Current observed result |
|---|---|
| Workers | 1 — `max-portal1` |
| Pages projects | 0 |
| D1 databases | 0 |
| Durable Object namespaces | 0 |
| KV namespaces | 0 |
| Queues | 0 |
| Workflows | 0 |
| DNS zones | 0 |
| R2 | Not enabled / not inventoried |

The sole Worker `max-portal1` remains a dashboard-template artifact (`last_deployed_from: dash_template`), with no assets and no discovered routes. It is not proven to be a MAX// application deployment. Preserve it; do not overwrite or delete it.

This inventory confirms the new account still has no provisioned app hosting/data targets. The candidate dry-run success does not establish that any app can be deployed or reached in the account.

## 6. Configuration and automation findings

The following configuration gaps remain in the candidate branch:

1. `wrangler.toml` and `wrangler.marketplace.toml` contain stale legacy account ID literals. Root config also repeats that stale ID in `[vars].CLOUDFLARE_ACCOUNT_ID`.
2. Root and Marketplace configs refer to old D1 database names/IDs absent from the new account. Project ICV config also points to an old D1 target.
3. The root Worker declares six Durable Object classes. Specialist research and Exa configs separately declare `WebDomainReader` and `ExaSearchQuota`; Marketplace staging exports several overlapping classes. A source-level binding/call-graph ownership audit is still required before namespace creation.
4. Portal and Marketplace use Worker Assets configs, while package scripts still expose separate Pages deployment surfaces. Worker Assets remains the recommended canonical pattern; do not provision duplicate Pages projects without a deliberate architecture decision.
5. Portal Cloudflare workflow still couples production D1 migrations and Worker deployment in one job (`npm run deploy:worker:with-migrations`). WP015.23's desired separate migration gate is not yet implemented.
6. Marketplace has partial staging/production Worker jobs, but staging is restricted to pushes on `main`; production is manual-dispatch/main plus SHA/schema checks. Its configs still target absent/stale resources.
7. Project ICV, BEEMAX Research Source and BEEMAX Exa Search have candidate dry-run coverage but no complete, approved staging/production delivery pipeline.
8. No production domain/zone is available in the new account inventory. Do not invent a domain or public route.

## 7. MAX// capability and product qualification boundaries

This infrastructure scan does not establish that all MAX// architecture is operational. Current documented boundaries remain:
- BEEMAX is the external implementation/coordinator of MAX; MAX-LLM, MAX-DNN and MAX Solver are internal capabilities, not substitutes for the full BEEMAX architecture.
- ICV means **Identity-Coordinated Virtualization**. ICV specialist lanes are not the same as the ten MAX// workforce domains.
- MAX VIRTUAL is the account-wide virtualized operating environment; Portal-OS1 is the private command center; MAX Portal is the controlled access gateway.
- The five application deployment targets are an infrastructure plan, not proof that the five services are running.
- MAX-CHESS candidate UI/replay work has passed the current CI suites, but proprietary MAX engine/BEEMAX/ICV integration, recovered original eight archetypes, empirical MAX-QGA validation, physical-device/accessibility acceptance and release security gates remain outstanding.
- MAX-CHESS R1 remains **NO-GO** pending its release gates.

## 8. Action-ready sequence

### A. Immediate code/evidence work — can proceed without infrastructure mutation
1. Resolve the CycloneDX generator failure using a reproducible pinned tool invocation or supported output path; validate the resulting artifact independently.
2. Triage the seven audit entries and identify exact dependency paths and safe patched versions; do not use blanket `npm audit fix --force`.
3. Separate Portal's D1 migration job from Worker promotion and require explicit migration approval/evidence.
4. Complete DO class ownership/call-graph mapping and produce the checked-in five-app deployment manifest.
5. Add fail-closed account/resource identity checks to deployment workflows and remove stale account literals through reviewed configuration changes only after new resource IDs exist.
6. Add reusable deployment automation for the five apps, staging-first, exact-SHA artifact promotion, isolated secrets and smoke/identity tests.

### B. Infrastructure work — awaiting explicit authorization
Staging-only provisioning is **not authorized yet**. The previous explicit question asking permission to create the bounded staging infrastructure in the new Cloudflare account remains unanswered. No resources are to be created until authorization is explicit and the exact resource list/DO ownership is finalized.

Production resources, production D1, domain/DNS, production deployment, data migration and payments remain separate approvals even if staging provisioning is authorized.

## 9. Current disposition

**WP015.24: WIDE SCAN COMPLETE / EVIDENCE UPDATED / ACTION PLAN READY / STAGING PROVISIONING BLOCKED PENDING AUTHORIZATION.**

- Candidate code verification: PASS across the listed functional/build workflows.
- Dependency security/SBOM: FAIL.
- Cloudflare new-account application resources: absent.
- Deployment automation: partial; architecture specified but not complete.
- PR #8: open, draft, unmerged.
- Production/live operations: not performed.

**Next WP:** WP015.25 — Dependency/SBOM Gate Repair and Deployment Pipeline Hardening  
**Objective:** Clear the security evidence failure and convert the approved five-app architecture into verified, reusable staging-first automation without crossing production boundaries.  
**Immediate deliverable:** Reproducible CycloneDX validation, advisory remediation plan, DO ownership map, and a reviewed deployment manifest/workflow change set.
