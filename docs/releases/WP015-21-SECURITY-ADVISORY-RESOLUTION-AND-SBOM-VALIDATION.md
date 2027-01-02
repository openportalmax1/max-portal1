# WP015.21 — Security Advisory Resolution and Independent SBOM Validation

**Status:** IN PROGRESS — read-only audit automation committed; first execution is queued and has not produced results.
**Branch:** `wp015-13/max-chess-intelligence-recovery`
**Latest workflow commit:** `58c0e7c7f037d9d13370ed0a0e7b08438d937005`
**PR:** #8, open/draft/unmerged.

## 1. Audit execution path established

Added `.github/workflows/dependency-security.yml`. It is scoped to dependency/manifest/workflow changes on pull requests to main, pushes to this candidate branch, and manual dispatch.

The workflow:
1. Checks out the exact triggering revision.
2. Uses Node 24 and records Node/npm versions, lockfile SHA-256 and npm lockfile node count.
3. Runs `npm ci` against the committed lockfile.
4. Captures full `npm audit --json` and production-only `npm audit --omit=dev --json`, preserving JSON, stderr and exit codes.
5. Generates CycloneDX JSON using pinned `@cyclonedx/cyclonedx-npm@7.0.1` with its `--validate` option.
6. Fails closed if audit JSON is incomplete or any critical/high vulnerability remains.
7. Uploads audit and SBOM evidence as a 30-day workflow artifact, including on failure.

The workflow makes no repository content writes, dependency changes, Cloudflare calls, deployments or migrations. It has `contents: read` only.

## 2. Triggered runs and deployment boundary

A push of the workflow commit triggered four runs:
- Dependency Security and SBOM — run `53173900049`
- Workspace typecheck — run `53173900112`
- Catalogue integrity — run `53173900073`
- Cloudflare build, test and deploy — run `53173900197`

At the latest status query all four were queued; no job logs, audit results, SBOM artifact or conclusions were available yet.

The existing Cloudflare workflow was inspected. Its production deploy job is conditional on a push/workflow-dispatch event targeting `refs/heads/main`, and it additionally requires an approved SHA matching the current main commit. This candidate branch push does not satisfy that condition. The queued Cloudflare job is the build/test job; its deployment commands are dry-run only. No production deployment or migration was triggered by this candidate-branch event.

## 3. Existing SBOM and audit status

The committed lockfile-derived CycloneDX inventory remains at `docs/releases/sbom/max-chess-r1.cdx.json`, sourced from lockfile blob `916dd5251a6a92b457675add34f745bec5759ba9`. It is a structurally checked, reconstructed npm dependency graph, not the final validated deliverable. The workflow will generate a tool-produced SBOM from the installed tree and validate it before upload.

Previously reported build-log findings remain 1 critical, 4 high, 1 moderate and 1 low. These are historical aggregate counts, not current exact advisory findings. No advisory has yet been cleared or dispositioned.

## 4. Next evidence required

After the queued run completes:
- Verify run SHA matches this candidate.
- Retrieve audit and SBOM artifacts.
- Review full and production advisory IDs, package versions, paths, patched versions and severity.
- Compare generated CycloneDX with the committed lockfile inventory.
- Remediate critical/high findings only through a separately reviewed dependency change, then rerun audits and full tests.
- Complete non-npm asset, license-notice and external-service inventory.

**Release disposition:** WP015.21 IN PROGRESS; MAX-CHESS R1 remains NO-GO until the audit and complete release security review pass. No dependency updates, merges, production deployment, migrations or live-money actions are authorized or performed.


## 5. Execution result — updated by WP015.24

The first completed Dependency Security and SBOM run for the candidate PR is run `53175726371`. It checked out the PR's synthetic merge commit `9927907cc39e41153c9b231c79193bc83c0102ed` (candidate branch head at the time: `fe4995073dbef862a789fd0e3a1770c99a1f9a6c`). The exact lockfile SHA-256 was `53d152969133c74f9be2a7786f6feb4ae0af8e590e649ee60f8fc17dd4d52ff8`.

- Full audit: 7 vulnerable package entries (1 critical, 4 high, 1 moderate, 1 low).
- Production-only audit: 1 low Hono finding; do not classify all seven as production vulnerabilities.
- CycloneDX generator `@cyclonedx/cyclonedx-npm@7.0.1 --validate` failed with `ERROR | cannot validate BOM.`
- Artifact `18415342977` uploaded audit JSON/stderr/exit-code evidence. The downloaded ZIP contained no usable CycloneDX SBOM.
- The audit identifies Vite 8.3.5 (critical), Hono 4.13.23 (low), semver 7.8.5 (moderate), ws 8.23.1 (high), Wrangler 4.152.0 (high aggregate), `@cloudflare/vitest-plugin` 1.4.7 (high aggregate), and Miniflare 5.20261019.2-beta (high).
- The automatic fix suggestion for `@cloudflare/vitest-plugin` is a major downgrade to `0.0.0`; do not apply it blindly.

**Updated status: FAIL — audit evidence captured; SBOM generation/validation failed; critical/high security gate not cleared.** No dependency changes were made. WP015.24 records the exact findings and action plan. MAX-CHESS R1 remains NO-GO.
