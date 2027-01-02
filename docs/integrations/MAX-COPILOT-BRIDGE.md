# MAX// Copilot Bridge — Bidirectional Integration Specification

**Work package:** WP003-CB  
**Decision:** OPTION C APPROVED — bidirectional integration  
**Status:** SPECIFICATION / IMPLEMENTATION BASELINE — not deployed or connected  
**Track:** Flow 2; independent of Flow 1's five-app revenue release  
**Repository:** `openportalmax1/max-portal1`  
**Branch:** `flow2/wp003-copilot-bridge-bidirectional`  
**Parent:** Flow 2 WP002 baseline commit `555116cfbc10ca6639e99151f7693cf94ff8e616`

## 1. Objective

Build a governed, bidirectional bridge between Microsoft Copilot / supported Microsoft 365 Copilot extensibility surfaces and MAX//. The bridge must allow authorized information and actions to move in either direction through explicit adapters, user consent, least-privilege authorization, provenance, and auditable execution.

This is a MAX// integration capability, not a claim that a native ChatGPT Marketplace plugin for consumer Microsoft Copilot exists. The deliverable is a MAX-owned integration service with provider-specific adapters and documented setup paths.

## 2. Meaning of bidirectional (Option C)

The bridge comprises two independently permissioned paths:

### A. Copilot → MAX//
A user working in a supported Microsoft Copilot / Microsoft 365 Copilot surface can invoke approved MAX// capabilities or retrieve approved MAX// knowledge through a MAX-published tool surface (for example, an MCP server or supported Microsoft 365 Copilot declarative-agent/plugin extension).

Examples:
- Search approved MAX OMNIA collections.
- Retrieve a cited MAX// architecture or project record.
- Submit a bounded research or workflow request to BEEMAX.
- Request a status summary from an authorized MAX// project.
- Create a proposed MAX// action for human approval; never silently execute privileged actions.

### B. MAX// → Copilot
A user working in MAX// can invoke supported Microsoft capabilities through Microsoft-authenticated APIs and registered Microsoft 365 Copilot extensibility surfaces, subject to tenant, license, API availability, and consent.

Examples:
- Search authorized Microsoft 365 content via Microsoft Graph / supported Copilot APIs.
- Send a user-approved prompt or task to a supported Microsoft agent/API where the documented API supports that operation.
- Retrieve approved results and citations into MAX OMNIA.
- Route an approved action to a Microsoft 365 service through its supported Graph/API endpoint.

**Important limitation:** Do not assume that the consumer Copilot website exposes a general-purpose API for reading every personal Copilot conversation, injecting arbitrary prompts into its UI, or controlling all Copilot features. Do not scrape private browser sessions or automate a user's authenticated UI as a substitute for an official API. Each provider adapter must declare exactly which Microsoft product surface and API it supports.

## 3. System architecture

```mermaid
flowchart LR
  subgraph MS["Microsoft ecosystem"]
    M1["Microsoft Copilot surfaces"]
    M2["Microsoft 365 Copilot extensibility"]
    M3["Microsoft Graph / supported APIs"]
  end
  subgraph MAX["MAX//"]
    B["MAX// Copilot Bridge"]
    A["Provider adapters"]
    P["Policy & consent gateway"]
    I["ICV identity / capability checks"]
    E["BEEMAX orchestration"]
    O["MAX OMNIA provenance archive"]
    R["MAX Reality audit / state"]
  end
  M1 <--> M2
  M2 <--> M3
  M2 <--> B
  M3 <--> A
  B <--> A
  B --> P --> I --> E
  E <--> O
  E --> R
```

The diagram is an intended architecture. Every connection remains unverified until implemented and tested against a named environment and exact candidate SHA.

## 4. Integration surfaces and provider adapters

Use an adapter boundary so MAX// does not bind its core to one Microsoft API generation.

Initial adapters:
1. **MAX MCP Server Adapter** — publishes selected MAX// tools/resources to compatible clients. Tool discovery is read-only by default; write tools require explicit policy and confirmation.
2. **Microsoft 365 Copilot Extension Adapter** — packages approved MAX// tools for supported Microsoft 365 Copilot extensibility mechanisms, such as declarative agents/plugins and MCP where supported by the target surface.
3. **Microsoft Graph Adapter** — accesses only documented Graph resources granted by the user's delegated or tenant-approved application permissions.
4. **Microsoft Copilot API Adapter** — optional, capability-gated adapter for Microsoft 365 Copilot APIs where tenant, licensing, API availability, and permissions allow. It must not imply coverage of consumer Copilot chat history or unsupported operations.
5. **MAX Chat / Portal Adapter** — exposes supported Microsoft-connected capabilities to MAX Portal and BEEMAX using the same policy gateway.

Each adapter must publish a machine-readable capability manifest containing:
- provider and product surface;
- supported operations and API versions;
- delegated/application permission requirements;
- data categories accessed;
- read/write classification;
- consent and confirmation requirements;
- licensing/tenant prerequisites;
- rate limits and retention behavior;
- known limitations and unsupported operations.

## 5. Identity, consent, and trust

- Use Microsoft Entra OAuth/OIDC for Microsoft account and tenant authorization; never collect or store Microsoft passwords.
- Prefer delegated user permissions for user-context access. Application permissions require a documented tenant administrator approval and narrow resource scope.
- Keep MAX// identity and Microsoft identity linked by a revocable, purpose-specific account-link record. Do not equate the two identities.
- Use ICV for MAX// capability eligibility and scoped authorization; the provider token is not itself MAX// authorization.
- Store refresh/access tokens only in an approved secrets vault or encrypted token store, with rotation, revocation, expiry, and least privilege. Never commit tokens or client secrets.
- Support pseudonymous MAX// access where a feature does not require a Microsoft identity. Microsoft-connected actions necessarily require the relevant Microsoft authorization.
- Do not expose the user's root signing key to Microsoft or to the bridge. Use a delegated service identity and signed, auditable attestations; root authority signs trust metadata only through a separately governed signing process.
- Every cross-system data transfer must have a purpose, scope, user or tenant authorization, retention rule, and provenance record.

## 6. Data and execution contract

Every request must carry a validated envelope:
- `request_id`, `correlation_id`, `issued_at`, `expires_at`;
- authenticated principal and linked identity reference;
- provider, product surface, tenant context where applicable;
- requested capability and resource scope;
- data classification and purpose;
- read/write classification;
- consent reference and required confirmation;
- policy decision and decision version.

Every response must preserve:
- provider/source identity and API surface;
- source object identifiers and source timestamps where available;
- citations or source URLs when the provider returns them;
- retrieval time and adapter version;
- transformation steps and any AI-generated synthesis label;
- integrity digest for archived payloads where appropriate;
- authorization and audit correlation identifiers.

Execution policy:
- Read-only retrieval may proceed only within the user's granted scope.
- Any external write, send, publish, delete, financial action, permission change, or irreversible operation requires a clear preview and explicit user confirmation.
- High-impact operations require server-side policy approval and may require a second authorized approver.
- Model output alone must never authorize an operation.
- Idempotency keys and replay protection are mandatory for write operations.
- Denials, expired consent, and revoked links fail closed.

## 7. API shape (proposed internal contract)

Initial endpoints, subject to repository conventions and API review:
- `GET /integrations/copilot/manifest` — expose bridge capabilities and prerequisites.
- `GET /integrations/copilot/connect/start` — initiate Entra authorization using server-generated state and PKCE.
- `GET /integrations/copilot/connect/callback` — validate state/nonce and complete the authorization-code flow.
- `GET /integrations/copilot/connections` — list the current principal's linked Microsoft connections, redacted.
- `DELETE /integrations/copilot/connections/{connectionId}` — revoke and delete the link/token set.
- `POST /integrations/copilot/dispatch` — invoke a named, allowlisted adapter capability after policy checks.
- `POST /integrations/copilot/actions/{actionId}/confirm` — confirm a pending external write.
- `POST /integrations/copilot/actions/{actionId}/cancel` — cancel a pending action.
- `GET /integrations/copilot/audit/{correlationId}` — retrieve an authorized audit summary.

Do not expose raw provider tokens, internal secrets, or unfiltered Microsoft Graph pass-through endpoints.

## 8. Security and privacy requirements

- OAuth authorization-code flow with PKCE, state, nonce, issuer/audience validation, exact redirect URI allowlist, and CSRF protection.
- Validate tenant and issuer; prevent cross-tenant token confusion.
- Encrypt tokens at rest; redact tokens, prompts, private content, and sensitive identifiers from logs.
- Enforce per-user and per-tenant rate limits, quotas, request size limits, timeouts, and circuit breakers.
- Use SSRF-safe outbound request handling and strict provider host allowlists.
- Validate tool schemas and response payloads; defend against prompt injection in retrieved Microsoft content. Retrieved content is data, never policy or executable instruction.
- Apply retention and deletion controls to imported content; archive only what the user or tenant authorized.
- Keep audit metadata separate from content where feasible; avoid turning audit into cross-service surveillance.
- Run dependency, secret, SAST, DAST, API authorization, tenant-isolation, and data-deletion tests.
- No production secrets, real tenant connection, or deployment is part of this specification commit.

## 9. User experience

A user sees one MAX// connection panel:
- Connect Microsoft account / organization.
- Explain the exact product surface and permissions before consent.
- Show granted scopes and supported capabilities.
- Allow disconnect, revoke, and data deletion.
- Show per-request source attribution and confirmation before writes.
- Offer a no-Microsoft, pseudonymous MAX// path for capabilities that do not depend on Microsoft services.

A Microsoft user sees a MAX// tool/agent only after the relevant tenant administrator and user configuration steps are complete. Setup must not imply that installing a ChatGPT-side integration automatically installs a Microsoft Copilot extension.

## 10. Implementation sequence

**WP003-CB.1 — Repository and contract fit**
- Inspect existing API/router, auth, secrets, audit, and test conventions.
- Confirm supported runtime and adapter placement.
- Deliver: code-location decision and interface contract.

**WP003-CB.2 — Read-only MAX MCP surface**
- Publish a minimal allowlisted set of MAX// read-only tools/resources.
- Validate authentication, identity mapping, schema, source citations, and audit.
- Deliver: local/staging protocol tests; no broad data access.

**WP003-CB.3 — Microsoft Entra connection**
- Implement OAuth/PKCE, encrypted token storage, connection lifecycle, least-privilege delegated scopes, and revocation.
- Deliver: mocked OAuth tests plus a separately approved test-tenant integration.

**WP003-CB.4 — Microsoft 365 Copilot extension**
- Package the MAX tool surface for a specifically supported Microsoft 365 Copilot extension path.
- Validate manifest, tenant setup, permissions, and tool invocation.
- Deliver: installable test package and tenant-specific validation record.

**WP003-CB.5 — MAX → Microsoft read adapter**
- Implement only the Microsoft Graph / Copilot API operations confirmed available for the selected tenant and license.
- Deliver: source-attributed retrieval with authorization and deletion tests.

**WP003-CB.6 — Controlled write actions**
- Add preview, explicit confirmation, policy approval, idempotency, and audit.
- Deliver: sandbox-only write-action qualification.

**WP003-CB.7 — Bidirectional acceptance**
- Test both directions on a frozen SHA with independent review, threat model, privacy review, tenant isolation, revocation, and failure recovery.
- Deliver: acceptance report and go/no-go recommendation.

The sub-work packages do not authorize production deployment, tenant-wide consent, broad application permissions, or external writes.

## 11. Acceptance criteria

The bridge is not complete until all of the following are demonstrated:
1. A user can link and unlink a Microsoft identity through a secure authorization flow.
2. MAX// can expose a minimal, authenticated, documented read-only tool set to a supported Copilot surface.
3. A supported Microsoft Copilot surface can invoke those MAX tools with the correct user/tenant context.
4. MAX// can retrieve a supported Microsoft resource through an officially documented API and preserve source attribution.
5. Both directions enforce least privilege, user consent, ICV authorization, and revocation.
6. External write actions require preview and explicit confirmation and are protected against replay.
7. Cross-tenant, unauthorized, expired-token, revoked-token, prompt-injection, and data-deletion tests pass.
8. Logs and audit records contain no secrets or unnecessary private content.
9. The supported Microsoft product surfaces, licenses, API limitations, and tenant setup are documented.
10. CI and independent review pass on the exact candidate SHA.

## 12. Explicit non-goals and constraints

- No scraping or extraction of consumer Copilot browser sessions.
- No claim of universal access to personal Copilot conversation history.
- No password collection or storage.
- No automatic cross-posting, sending, publishing, deletion, payment, or permission changes.
- No root private-key export or exposure.
- No automatic import of an entire Microsoft 365 tenant into MAX OMNIA.
- No production deployment, tenant-wide admin consent, or broad application permissions in this work package.
- No changes to Flow 1's five-app revenue release or Digital Wallet scope.

## 13. Current decision and status

**Option C is approved by the owner:** build both integration directions.

The approval authorizes the bidirectional design and implementation work within the above safeguards. It does not by itself grant Microsoft tenant admin consent, approve production deployment, or authorize external write actions.

**Current status:** branch created; this document defines the approved target. No Copilot tenant is connected and no bridge is deployed.
