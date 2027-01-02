# WP015.18 — MAX-CHESS Dependency Security and Software Bill of Materials Audit

**Date:** 2027-01-01  
**Repository:** `openportalmax1/max-portal1`  
**Branch:** `wp015-13/max-chess-intelligence-recovery`  
**PR:** #8 (open, draft, unmerged)  
**Audited revision:** `25d6c9e4f27d957e3b7d69c7ece3940648c3cb7d`  
**Lockfile blob:** `916dd5251a6a92b457675add34f745bec5759ba9`

## 1. Executive disposition

**WP015.18 result: PARTIAL — dependency graph and declared-license inventory established; advisory-level vulnerability audit and distributable SBOM remain pending.**

The exact candidate lockfile was read from the audited commit. The earlier Cloudflare Workers Builds install log reported **7 dependency vulnerabilities: 1 low, 1 moderate, 4 high and 1 critical**. That log did not identify affected packages, advisory IDs, dependency paths, patched versions or reachability. A Git comparison from the build SHA `a9ccb465f425394fe2dc78c3c3016bd008091ccf` to the audited revision shows only documentation files changed; the dependency lockfile was not changed in those follow-up commits. The earlier count therefore relates to the same lockfile, but is not a substitute for a fresh `npm audit --json`.

## 2. Exact lockfile inventory

- Lockfile format: npm lockfile version 3.
- External package nodes: **461**.
- Nodes marked development dependencies: **434**.
- Nodes marked optional: **85**.
- Workspace set: `apps/pages`, `apps/worker`, `max-core`, `apps/marketplace`, `services/api-gateway`.
- Runtime engine declaration: Node.js `>=22.12.0`.
- Root package: `portal-os1@0.1.0`.

These are lockfile metadata counts, not a claim that every optional or development package is shipped to users.

### 2.1 Key resolved packages

| Package | Locked version | Declared lockfile license | Dependency class |
|---|---:|---|---|
| chess.js | 1.4.0 | BSD-2-Clause | runtime |
| React | 19.3.1 | MIT | runtime |
| React DOM | 19.3.1 | MIT | runtime |
| React Router DOM | 7.18.7 | MIT | runtime |
| Three.js | 0.187.0 | MIT | runtime |
| exa-js | 2.30.0 | MIT | runtime |
| jose | 6.2.19 | MIT | runtime |
| robots-parser | 3.0.1 | MIT | runtime |
| Hono | 4.13.23 | MIT | runtime |
| Vite | 8.3.5 | MIT | development |
| Vitest | 5.0.5 | MIT | development |
| Wrangler | 4.152.0 | MIT OR Apache-2.0 | development |
| @cloudflare/vitest-plugin | 1.4.7 | MIT | development |
| @playwright/test | 1.65.2 | Apache-2.0 | development |
| TypeScript | 5.9.3 | Apache-2.0 | development |
| Zod | 4.6.7 | MIT | runtime |

The table is a focused selection, not the complete package inventory.

## 3. License metadata findings

The lockfile contains declared license metadata across the dependency graph, including MIT, Apache-2.0, BSD, ISC, MPL-2.0, LGPL-3.0-or-later and compound expressions.

Six package nodes have no license field:
- Five are local workspace links (`@beemax/api-gateway`, `@max/marketplace`, `@portal/pages`, `@portal/worker`, `max-core`). Their license status must be established from the actual workspace source and owner policy; the missing lockfile field is not itself proof of an unlicensed package.
- One is `reserved@0.1.2`, marked development-only, with no license metadata in the lockfile. Its origin and necessity require investigation.

Fourteen lockfile entries carry an LGPL-3.0-or-later component in their license expression. They are optional, development-tree platform variants of the `@img/sharp-libvips` / `@img/sharp` family. Confirm whether any such components are installed, bundled, redistributed or included in a release artifact before making a distribution-level conclusion.

**No legal conclusion is made.** Lockfile license fields are metadata, not a legal review of full license texts, notices, bundled assets, fonts, textures, models or source provenance. No complete license compliance package is certified by this report.

## 4. Vulnerability evidence and limitations

### Existing evidence
The Workers Builds log associated with the unchanged lockfile reported:
- Critical: 1
- High: 4
- Moderate: 1
- Low: 1

### Not yet established
- Vulnerable package names and exact installed versions.
- CVE/GHSA/npm advisory identifiers.
- Direct versus transitive dependency paths.
- Whether vulnerable code is reachable in the Portal, Marketplace, Worker or build-only environment.
- Patched versions and safe upgrade ranges.
- Whether a fix would affect runtime compatibility or MAX-CHESS behavior.

The connected GitHub fetch surface rejected the Dependabot and code-scanning alert endpoints as unsupported URLs. This is a connector-surface limitation; it is **not** evidence that the repository has no alerts.

The current runtime does not contain a checkout of this repository, and no package installation or network-enabled npm audit execution was performed. Consequently, no fresh advisory database query, `npm audit --json`, license scanner or CycloneDX/SPDX generator was run. Do not infer advisory details from the aggregate count.

## 5. Required audit completion

Run against this exact lockfile in an authorized build environment:
1. `npm ci` using the repository's declared Node version and package manager.
2. `npm audit --json` and retain the raw report, timestamp, npm version and registry/audit source.
3. Produce a complete CycloneDX or SPDX SBOM with package URLs, exact versions, dependency relationships, hashes and license expressions.
4. Investigate all critical/high findings first; map each to the exact dependency path, runtime/build exposure, patched version and regression tests.
5. Resolve the `reserved@0.1.2` provenance/license gap and inspect all workspace package license declarations.
6. Review third-party fonts, textures, models, icons, audio and other shipped assets separately from npm packages.
7. Re-run build, typecheck, unit, integration and browser suites after any separately approved dependency change.

Do not run `npm audit fix`, update ranges, regenerate the lockfile or modify dependencies as part of this evidence-only work package.

## 6. MAX-CHESS release implications

The previous vulnerability count includes one critical and four high findings. Until advisory-level triage establishes the affected packages, exposure and remediation, the dependency security gate remains **OPEN**. This is a release blocker, not a claim that the vulnerabilities are exploitable in the live application.

No dependencies, lockfile entries, package scripts, build workflows, secrets or deployment settings were changed. No merge or deployment was performed.

**MAX-CHESS R1 remains NO-GO.**


## 7. Quantified lockfile license-field distribution

A second read-only parse of the exact branch lockfile counted the declared license expressions across the 461 external package nodes:

| License expression | Nodes |
|---|---:|
| MIT | 334 |
| Apache-2.0 | 56 |
| MPL-2.0 | 13 |
| ISC | 13 |
| LGPL-3.0-or-later | 10 |
| BSD-2-Clause | 5 |
| MIT OR Apache-2.0 | 4 |
| BSD-3-Clause | 4 |
| 0BSD | 3 |
| Unlicense | 3 |
| MIT-0 | 2 |
| CC0-1.0 | 2 |
| BlueOak-1.0.0 | 2 |
| Apache-2.0 AND LGPL-3.0-or-later AND MIT | 1 |
| Apache-2.0 AND LGPL-3.0-or-later | 3 |
| Missing license field | 6 |

The six missing fields comprise the five local workspace links and `reserved@0.1.2`, as detailed above. Counts are package-node metadata, not unique legal works, not a determination of license compatibility, and not a distribution-level compliance result.

## 8. Candidate CI status recheck

At the latest read of candidate head `25d6c9e4f27d957e3b7d69c7ece3940648c3cb7d`, the connected GitHub integration returned no pull-request workflow runs and no combined commit statuses. This is a point-in-time connector result; it does not establish why GitHub Actions did not run and does not substitute for an audit execution.

**Updated disposition remains PARTIAL / release NO-GO.** The exact advisory report, generated SBOM and licensing/asset review remain outstanding.
