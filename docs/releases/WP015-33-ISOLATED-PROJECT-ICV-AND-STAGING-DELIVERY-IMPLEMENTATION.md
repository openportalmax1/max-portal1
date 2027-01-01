# WP015.33 — Isolated Project ICV and Unified Staging Delivery

**Status:** IMPLEMENTED IN CANDIDATE / SECURITY-SBOM PASS / OTHER CI QUEUED / NO REMOTE STAGING MUTATIONS  
**Repository:** `openportalmax1/max-portal1`  
**Branch:** `wp015-13/max-chess-intelligence-recovery`  
**PR:** #8 — draft, open, unmerged  
**Date:** 2027-01-01

## Result

The candidate now contains an independently owned Project ICV executor and D1 schema, a signed Portal-to-ICV service contract, account-bound Workers AI support, isolated Marketplace staging schema generation, five application-specific staging configurations, and a unified staging release workflow.

This work package changed repository source, tests, configuration and GitHub automation only. It did not run the remote staging workflow, apply a remote migration, deploy a Worker, create a Durable Object namespace, install a secret, configure DNS, or mutate production.

## Project ICV execution boundary

Portal remains authoritative for staff identity, workflow/project state, ICV assignment, capability registration, dependency readiness, lease ownership, cancellation and Governor review.

Portal signs the exact execution body with a short-lived HMAC assertion bound to the step idempotency key. The private Project ICV Worker verifies the signature, timestamp and body before processing. Tampered, unsigned, stale or disabled requests fail closed.

The Project ICV Worker owns its own D1 operation journal and provider accounting:
- `project_icv_operations`
- `workers_ai_neuron_reservations`
- `beemax_call_accounting`
- `provider_observations`

The isolated schema does not import Portal staff sessions, workflows, ICV registry, capability registry, assignments, orchestration projects/steps, security audit or product/factory tables. The Worker no longer queries Portal orchestration or staff tables.

The operation hash excludes the renewable lease expiry but binds the remaining request, provider, model and MAX-LAYER template. Completed operations replay their saved receipt; altered request/model identity conflicts; uncertain operations remain fenced against automatic duplicate execution. Portal checks current authority and project state before accepting a result, so a late result after cancellation is not persisted as project evidence. MAX-LAYER data is accepted only on the discovery step.

## Workers AI

Workers AI can execute through the account-bound `AI` service binding without placing a Cloudflare API token in Worker runtime secrets. The API-token provider remains as a fallback. Both Portal and Project ICV staging configs declare the AI binding and retain bounded neuron reservation and zero-billed-cost policy settings.

## Tests added or updated

- Isolated Project ICV schema test checks required tables, forbidden Portal tables, FK integrity, immutable completed/uncertain receipts and accounting structures.
- Isolated Project ICV D1 integration test uses the dedicated `PROJECT_ICV_TEST_DB` binding to exercise signed execution, account-bound Workers AI inference/accounting, journal persistence, lease-renewal replay and tamper rejection.
- Existing Project ICV tests now exercise signed requests, capability revocation, cancellation, idempotent replay and connected/embedded service behavior.
- Workers AI chat tests cover account-bound AI execution without runtime API credentials.
- Marketplace isolated-schema test runs after its generated staging migration is produced and now compiles the exact public catalogue GET query shapes for category/product listings, product detail/reviews and creator listings against the fresh schema.

The exact-head Dependency Security and SBOM workflow (run `53190320902`, head `8d4f7c55b14a48e550c6033490e0653d7a100747`) passed: full and production npm audits both report zero findings; CycloneDX 1.6 contains 365 components and 386 dependency records; independent schema validation and critical/high enforcement passed. The other current-head CI workflows remain queued/pending, so the full candidate is not yet certified.

## Staging architecture

All five staging configurations target new Cloudflare account `3967f13e9c6ce899f4e177c113734a1e`:

| Application | Worker | Data/state |
|---|---|---|
| Portal | `max-portal-staging` | `max-portal-staging-db`; three Portal-owned core DO classes |
| Marketplace | `marketplace-staging` | `max-marketplace-staging-db`; no DO or service binding |
| Project ICV | `portal-project-icv-executor-staging` | `max-project-icv-staging-db`; no DO |
| Research Source | `beemax-research-source-staging` | `WebDomainReader`, `ResearchReaderQuota` |
| Exa Search | `beemax-exa-search-staging` | `ExaSearchQuota` |

Portal has private service bindings to Research Source, Exa Search and Project ICV. Research owns its reader/quota classes; Exa owns its quota class. Marketplace and Project ICV own no Durable Objects.

Marketplace staging is catalogue-only. Its generated customer schema uses a Marketplace-owned factory-reference projection rather than a foreign key into Portal `products`; it excludes Portal staff, access-audit, security-audit and factory-run tables. Customer identity, downloads, payments, settlement, Portal control-plane service bindings and Durable Objects are not enabled in the public customer compartment.

## Unified staging release workflow

`.github/workflows/cloudflare-staging.yml` now defines:
1. Candidate verification: workspace typecheck, builds, Vitest, isolated schema tests, Marketplace boundary checks, OpenAPI checks, dry-run deployment of all five configs and Playwright E2E.
2. An independent security/SBOM gate: exact-lockfile full and production audits, reproducible CycloneDX 1.6 generation, independent schema validation and critical/high enforcement.
3. A separate remote D1 migration job. It checks the Cloudflare account ID, verifies the exact three staging D1 names/UUIDs against the new-account API inventory, and only then applies the Portal, Marketplace and Project ICV staging migrations.
4. Private specialist Worker deployment, followed by Portal and Marketplace application deployment.
5. A fresh random HMAC secret provisioned to the Project ICV and Portal Workers without printing or storing the value in the repository.
6. Portal health and Marketplace catalogue smoke tests.

The workflow is restricted to the main branch for release jobs and uses separate `staging-migrations` and `staging` environments. It does not deploy production. Staging public surfaces use Workers.dev; no custom domain or DNS zone is configured.

## Outstanding gates and boundaries

- PR #8 remains draft/open/unmerged.
- Exact current candidate head `ebc138026d2cbf12187323b8fb7d7d5e25ae5925` has queued push and PR workflows; no current-head green result is established.
- The unified staging workflow is committed but has not run. The three staging D1 databases remain at their last verified empty state until the separate migration job runs.
- Portal operator login is not provisioned in the new account; no staff credential has been generated or exposed.
- Research Source remains fail-closed until a curated source catalogue/domain allowlist is configured; its daily quota remains zero.
- Exa Search remains disabled until its provider credential is provisioned.
- Marketplace is catalogue-only; customer identity, downloads, payments and settlement remain disabled.
- No payment processing is active. The previously specified native Circle USDC on Base Mainnet remains a design preference, not an activated payment rail.
- No production D1 target has been provisioned in the new account. Production migration/deployment gates remain closed.
- No Worker, Durable Object namespace, secret, route, custom domain, DNS record or application data was remotely created or mutated by this work package.

## Next action

Reconcile the exact current-head CI results, repair any failures, and make PR #8 review-ready only after all required checks pass. Merge may then trigger the gated staging migration/deployment workflow; verify service boundaries and acceptance before provisioning production targets.
