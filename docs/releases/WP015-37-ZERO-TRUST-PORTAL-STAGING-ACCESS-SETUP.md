# WP015.37 — Zero Trust Access Setup for Portal Staging

**Status:** REQUIRED ACCOUNT-OWNER SETUP — NOT CONFIGURED  
**Target account:** `3967f13e9c6ce899f4e177c113734a1e`  
**Portal staging hostname:** `max-portal-staging.openportalmax1.workers.dev`  
**Purpose:** Ensure Portal staging is authenticated before any remote staging migration or Worker deployment.

## 1. Verified current blocker

A read-only Cloudflare Access API request returned HTTP 403 with `access.api.error.not_enabled`. The new Cloudflare account currently has no enabled Zero Trust organization, Access application or Access policy. The account has no custom DNS zones.

Cloudflare supports Access protection for a Worker `workers.dev` hostname. A custom domain is therefore not a prerequisite for this staging access boundary. Zero Trust onboarding itself must be completed in the Cloudflare dashboard; the onboarding flow requires a team name and plan selection, including completion of the Free-plan setup.

No Portal Worker will be deployed publicly while this gate is unresolved. The unified staging workflow now runs an Access preflight before any remote staging D1 migration. A failed or missing Access setup blocks the entire staging release pipeline.

## 2. Enable Zero Trust

1. Open the Cloudflare dashboard and select **Zero Trust**.
2. Complete Zero Trust onboarding for the new connected account.
3. Choose the owner-approved team name and complete the plan setup.
4. Confirm the Zero Trust dashboard opens and the Access API no longer returns `access.api.error.not_enabled`.

Do not use the legacy Cloudflare account.

## 3. Create two reusable policies

### 3.1 Owner-only interactive policy

Create a reusable Access policy with:

- Name: `MAX Portal Staging — Owner`
- Decision: `Allow`
- Include: exactly one **Email** selector containing the owner-approved email address.
- Do not include **Everyone**, an unrestricted email domain, or a broad identity group.
- Keep the policy reusable and attach it to the Portal staging Access application.

### 3.2 CI service-auth policy

1. Create a dedicated Cloudflare Access service token for the staging CI acceptance job. Do not reuse a production token.
2. Store the service token's Client ID and Client Secret directly in the GitHub `staging` environment secrets. Never paste either value into a PR, issue, chat, commit or log.
3. Create a reusable Access policy with:
   - Name: `MAX Portal Staging — CI Service Auth`
   - Decision: `Service Auth` / API value `non_identity`
   - Include: exactly one **Service Token** selector referencing the new staging service-token ID.
4. Attach this policy to the Portal staging Access application.

Cloudflare evaluates Service Auth policies before ordinary Allow policies. The CI service token is not a general user identity and must not be used as an owner login.

## 4. Create the self-hosted Access application

Create a self-hosted application for exactly:

`max-portal-staging.openportalmax1.workers.dev`

Attach exactly these two reusable policies:

1. The owner-only interactive Allow policy.
2. The staging CI Service Auth policy.

Do not add an Everyone, public bypass or broad domain policy. The application must protect the Portal Worker's `workers.dev` hostname before the Worker is deployed with `workers_dev = true`.

## 5. Configure GitHub's `staging` environment

Add these environment variables:

| Variable | Value |
|---|---|
| `PORTAL_STAGING_ACCESS_APP_ID` | Access application ID |
| `PORTAL_STAGING_ACCESS_OWNER_POLICY_ID` | Reusable owner policy ID |
| `PORTAL_STAGING_ACCESS_OWNER_EMAIL` | Exact owner email in the policy |
| `PORTAL_STAGING_ACCESS_SERVICE_POLICY_ID` | Reusable CI Service Auth policy ID |
| `PORTAL_STAGING_ACCESS_SERVICE_TOKEN_ID` | Exact staging service-token ID |

Add these environment secrets:

| Secret | Value |
|---|---|
| `PORTAL_STAGING_ACCESS_CLIENT_ID` | Staging Access service-token Client ID |
| `PORTAL_STAGING_ACCESS_CLIENT_SECRET` | Staging Access service-token Client Secret |
| `CLOUDFLARE_API_TOKEN` | New-account token with Workers/D1 deployment permissions and Access application/policy read permission |
| `CLOUDFLARE_ACCOUNT_ID` | `3967f13e9c6ce899f4e177c113734a1e` |

The existing staging release workflow already checks the Cloudflare account ID. The Access preflight verifies the exact app hostname/type, both attached policy IDs, the owner policy's exact email-only Allow rule, the Service Auth policy's exact service-token selector, and that no additional policies are attached.

The post-deployment Portal health smoke test uses the service-token headers. This verifies both the application health endpoint and the Access-protected path without requiring an interactive login in CI.

## 6. Release sequence after setup

Once Zero Trust is enabled and the GitHub environment is populated:

1. Re-run the exact-head non-deploying CI checks and require them green.
2. Merge only after all required checks and review gates pass.
3. The protected main-branch staging workflow runs local verification and the exact-lockfile security/SBOM gate.
4. The Access preflight verifies the app and policies.
5. Only then may the workflow apply the three isolated staging D1 migration sets.
6. The workflow deploys private specialists, then Portal and the public catalogue-only Marketplace Worker.
7. Acceptance checks authenticate to Portal through the CI service token and smoke-test the public Marketplace catalogue.
8. Complete route-denial, private-service, quota, rollback and controlled-tester acceptance before any tester invitation.

## 7. Current disposition

- Zero Trust Access: **NOT ENABLED**.
- Access application/policies/service token: **NOT CREATED**.
- GitHub staging Access variables/secrets: **NOT CONFIGURED**.
- Portal staging public hostname: **MUST REMAIN UNDEPLOYED UNTIL PREFLIGHT PASSES**.
- Remote staging migrations and deployments: **BLOCKED**.
- Production, payment and MAX-CHESS R1 release: **NO-GO**.

**Next WP:** WP015.38 — Exact-Head CI Completion and Staging Release.  
**Objective:** Complete current-head verification and execute the protected staging release only after Access preflight passes.  
**Immediate deliverable:** Verified Access controls, green exact-head CI evidence, isolated staging migrations, five-target deployment and end-to-end acceptance ledger.
