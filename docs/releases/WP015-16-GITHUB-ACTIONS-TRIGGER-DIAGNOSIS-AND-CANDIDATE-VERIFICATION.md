# WP015.16 — GitHub Actions Trigger Diagnosis and Candidate Verification

**Date:** 2027-01-01  
**Repository:** `openportalmax1/max-portal1`  
**PR:** #8 (draft, open, unmerged)  
**Candidate evaluated:** `a9ccb465f425394fe2dc78c3c3016bd008091ccf`  
**Evidence ledger:** `docs/releases/WP015-15-MAX-CHESS-CANDIDATE-EXECUTION-AND-EVIDENCE-LEDGER.md`

## 1. Finding summary

The candidate did execute through Cloudflare Workers Builds. The Portal Pages and Marketplace production bundles built successfully. The subsequent configured Wrangler preview command failed because the Wrangler configuration's account ID does not match the authenticated Cloudflare account.

This is distinct from GitHub Actions. The GitHub Actions workflow-run query returned no runs for the candidate, and the commit status endpoint returned no classic statuses. The four relevant workflow definitions do exist on the PR base branch. The reason GitHub Actions did not create runs remains unresolved because repository Actions settings could not be read through the connected integration.

## 2. GitHub Actions workflow trigger inspection

The following workflow files were fetched from both `main` and `wp015-13/max-chess-intelligence-recovery`. Each pair had identical blob SHAs, so these workflows were already present on the PR base and were not introduced only by the candidate PR.

| Workflow | Main blob SHA | Declared trigger |
|---|---|---|
| `.github/workflows/ci-marketplace.yml` | `121906ff2adf1abcee82f3fefc696e33206340c4` | PR to main, push main, manual dispatch |
| `.github/workflows/runtime-e2e.yml` | `b5cbaab43832b5c8a5942940a2fd7a1e2d10fa93` | PR, push main, manual dispatch |
| `.github/workflows/typecheck.yml` | `bc8e3f1e61ff2ed4711b0dc3aa6c83e1578ec2d2` | PR, push, manual dispatch |
| `.github/workflows/cloudflare-ci.yml` | `cb5fb9312c25c9309d2b9b1850cc1a518b458531` | PR, push, manual dispatch |

For candidate SHA `a9ccb465f425394fe2dc78c3c3016bd008091ccf`:
- GitHub Actions workflow-run query for `pull_request`: empty.
- GitHub classic commit status list: empty.
- GitHub check-runs endpoint: two external-app checks were present (Cloudflare Workers Builds and CodeRabbit); no GitHub Actions check was observed.
- Repository Actions enablement/permissions: not readable with the connected GitHub integration.
- Cause: **UNRESOLVED**. Do not infer Actions are disabled or that draft status is the cause.

## 3. Cloudflare Workers Builds evidence

| Field | Value |
|---|---|
| Build UUID | `5172b094-b3c9-42b5-8bce-7a663110be93` |
| Check run | `164641800156` |
| Script | `max-portal1` |
| Trigger branch | `wp015-13/max-chess-intelligence-recovery` |
| Exact commit | `a9ccb465f425394fe2dc78c3c3016bd008091ccf` |
| Build command | `npm run build` |
| Deploy command | `npx wrangler preview` |
| Outcome | `fail` |

### 3.1 Build phase

The following completed:
- Node.js 24.22.1 / npm 10.9.2 environment initialized.
- `npm clean-install` completed.
- Portal Pages TypeScript and Vite production build completed.
- Marketplace TypeScript and Vite production build completed.

The resulting bundles included the 3D chess scene and related assets. This is a production bundle build result only, not a successful deployment or runtime qualification.

### 3.2 Preview phase

The configured `npx wrangler preview` command failed with Cloudflare API authentication error `10000`. Wrangler attempted account `99960cd7f2ea8da54f2a37fa3d8beda3`, while the authenticated account reported by the build log was `3967f13e9c6ce899f4e177c113734a1e`.

The build log explicitly says the account ID in Wrangler configuration does not match any authenticated account. No preview URL was returned. No successful preview or production deployment is evidenced.

Both `wrangler.toml` and `wrangler.marketplace.toml` contain the legacy account ID on both `main` and the candidate branch. The fact that a Cloudflare account is connected does not by itself establish that all Worker, D1, Durable Object and Marketplace resources are intended to move to that account.

**Do not replace the account ID, alter resource IDs, update bindings or change deployment commands until the owner confirms the intended Cloudflare account and a resource-by-resource target map is verified.**

## 4. Security and performance signals

The dependency installation log reported:
- 7 dependency vulnerabilities;
- 1 low;
- 1 moderate;
- 4 high;
- 1 critical.

No package names or advisory identifiers were included in the build log. Run a full advisory-level audit against the exact lockfile and produce an SBOM before tester release. Do not attribute these findings to MAX-authored code without evidence.

Build warnings:
- Portal main JavaScript chunk: 577.96 kB minified, exceeding Vite's 500 kB warning threshold.
- Marketplace `ChessScene.tsx` dynamic import is ineffective because `MaxChess.tsx` also statically imports it.

These are performance/code-splitting investigation items, not build failures.

## 5. CodeRabbit review check

The CodeRabbit check run for the candidate completed with conclusion `neutral`, title `Review rate limited`. Its output states analysis and feedback steps were skipped. This is not a successful review and must not be treated as approval.

## 6. Corrective action sequence

1. **GitHub Actions owner check:** inspect repository Settings → Actions → General. Confirm Actions are enabled, permitted actions policy, fork/PR workflow policy (if relevant), and whether required workflow runs are being suppressed. Do not change organization-wide policy without authority.
2. **Cloudflare account mapping:** owner confirms the intended account for `max-portal1`, Marketplace, D1, Durable Objects and all bound resources. Compare actual resource ownership before any config correction.
3. **Preview safety:** separately inspect the Workers Builds trigger's preview/deploy command and preview resource isolation. Do not change it to deploy or publish to production.
4. **Dependency audit:** run `npm audit --json` and generate an SBOM for the exact lockfile; triage all 7 findings, including the critical one, with fixed-version compatibility and provenance.
5. **Exact-SHA CI:** once GitHub Actions trigger cause is resolved, run non-deploying verification on an explicitly identified commit. Capture workflow run IDs, job logs, artifacts, exit statuses and skipped tests.
6. **Runtime/device/security:** continue the physical WebGL2, chess behavior, accessibility, bundle/source-map and tester-isolation gates from WP015.14.

## 7. Release disposition

- Exact-SHA Portal and Marketplace builds: **PASS**.
- Wrangler preview command: **FAIL** (account mismatch / authentication).
- GitHub Actions workflow execution: **NO RUN EVIDENCE; cause unresolved**.
- Dependency security: **BLOCKED** pending detailed audit.
- CodeRabbit: **RATE LIMITED; NO REVIEW RESULT**.
- Chess test suites and browser E2E: **NOT VERIFIED AS EXECUTED**.
- Physical-device, WebGL2, accessibility and tester qualification: **NOT EXECUTED**.
- Original proprietary engine and original eight: **NOT RECOVERED**.
- PR #8: **OPEN, DRAFT, UNMERGED**.
- Public R1 release: **NO-GO**.

No account configuration was changed, no workflow was dispatched, no PR was merged, and no production deployment, migration or live-money operation was performed.


## 8. Read-only Cloudflare resource inventory addendum

A read-only inventory was run against connected account `3967f13e9c6ce899f4e177c113734a1e` after the preview failure:

- Worker scripts returned: 1 total; matching Worker `max-portal1` exists in this account.
- D1 databases returned: 0 total; no Portal/Marketplace/Chess D1 database is present in this account inventory.

This confirms that the connected account contains the `max-portal1` Worker but does not contain the D1 database referenced by the repository's `wrangler.toml` and `wrangler.marketplace.toml` (`portal-os1-production4-db`, ID `0d802639-b961-46b1-980a-e08e726a3c81`). It reinforces that changing only the account ID would be unsafe and could break resource bindings. The legacy account's resource inventory is not accessible through the current connection, so ownership/location of the referenced D1 database remains unverified.

**Action:** keep the account and resource IDs unchanged until the owner confirms the authoritative Cloudflare account and a complete mapping of Worker, D1, Durable Object namespaces, services, routes, environments and secrets. No resource was created, migrated, rebound or modified during this inventory.
