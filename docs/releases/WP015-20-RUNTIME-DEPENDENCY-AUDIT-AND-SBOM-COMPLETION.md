# WP015.20 — Runtime Dependency Audit and SBOM Completion

**Status:** PARTIAL — CycloneDX dependency inventory and graph completed from the exact npm lockfile; runtime vulnerability audit remains unexecuted.
**Candidate branch:** `wp015-13/max-chess-intelligence-recovery`
**Lockfile blob SHA:** `916dd5251a6a92b457675add34f745bec5759ba9`
**SBOM:** `docs/releases/sbom/max-chess-r1.cdx.json`
**SBOM commit:** `e8a662a569b523338c99a886a1e35199b4c8fadd`

## 1. Work completed

The previous draft SBOM was corrected and regenerated from the exact candidate lockfile. The current CycloneDX 1.6 JSON contains:
- 461 unique npm component records, deduplicated by package URL/version.
- 462 dependency records, including the root application and package/workspace graph.
- 774 dependency edges reconstructed from npm lockfile package paths.
- Package URLs and versions, lockfile integrity hashes where present, license expressions where present, and available development/optional/resolved-source metadata.
- Source repository/ref and exact lockfile blob SHA in metadata.

A structural consistency check confirmed:
- Zero duplicate component `bom-ref` values.
- Zero dependency references pointing to missing component records (the root application is represented by CycloneDX metadata.component).
- Root dependency record includes 16 first-level edges.
- SBOM source lockfile blob SHA matches the candidate lockfile blob SHA.

This is a lockfile-derived npm dependency SBOM, not a complete product SBOM. It does not yet inventory non-npm assets (3D models, textures, fonts, icons, audio, media), OS/build image, external services, generated/embedded code or runtime platform components. CycloneDX schema validation with an independent validator has not been run. License metadata presence is not legal compliance evidence.

## 2. Runtime vulnerability audit

The prior Cloudflare build install log reported 7 vulnerabilities: 1 critical, 4 high, 1 moderate and 1 low. No advisory identities or package paths were included in the available log.

This execution environment has no checked-out repository and no usable npm registry/network execution path. The GitHub connector can read and write repository files but cannot execute `npm ci` or `npm audit`. The Dependabot alerts endpoint is not exposed by the connected GitHub integration. Accordingly:
- `npm audit --json` was not executed.
- `npm audit --omit=dev --json` was not executed.
- No CVE/GHSA IDs, affected package versions, reachability claims or patched versions are asserted.
- No dependency or lockfile changes were made.

Required execution in an authorized Node 22.12+ / npm environment against this exact lockfile:
1. Clean checkout pinned to the candidate commit and verify lockfile blob SHA.
2. `npm ci` and record Node/npm versions and exit code.
3. Capture `npm audit --json` and `npm audit --omit=dev --json` raw outputs, exit codes and timestamp.
4. Map each advisory to package/version, direct/transitive path, workspace, production reachability, fix version, regression risk and disposition.
5. Run recognized CycloneDX schema validation on the committed SBOM and compare tool-generated output against the lockfile-derived artifact.
6. Complete non-npm asset and external-service inventories, license texts/notices, first-party licensing declarations and provenance review.
7. Remediate critical/high findings only through a separately reviewed change, then repeat install, audit, typecheck, tests and build.

Do not run `npm audit fix` or alter dependency ranges without separate authorization.

## 3. Release disposition

**WP015.20: PARTIAL. MAX-CHESS R1 remains NO-GO.** The npm package inventory and reconstructed dependency graph are now materially more complete and tied to an exact lockfile. Vulnerability clearance and full-product SBOM completeness remain open release gates.

No dependency changes, lockfile changes, workflow dispatch, PR merge, Cloudflare resource changes, deployment, migration, payment or live-money operation occurred.
