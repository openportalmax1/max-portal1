# MAX// Universal Application Bridge

**Work package:** WP003-UB  
**Parent execution track:** WP003-CB (Copilot Bridge)  
**Status:** Architecture and implementation contract; not deployed  
**Branch:** flow2/wp003-copilot-bridge-bidirectional

## Objective

Provide one governed integration foundation through which BEEMAX can coordinate supported external AI applications and services, while external applications can invoke explicitly published MAX// capabilities. Initial provider targets are Microsoft Copilot and Google Gemini. The design must allow additional providers without coupling MAX CORE or BEEMAX to provider-specific APIs.

The bridge is a capability gateway, not a universal scraper, account mirror, or unrestricted AI-to-AI relay.

## Core architecture

```mermaid
flowchart TB
  U[Owner / authorized MAX identity]
  B[BEEMAX — adaptive emergent intelligence]
  I[ICV identity, capability and policy checks]
  G[MAX// Universal Application Bridge]
  M[MAX MCP capability surface]
  A[Provider-specific adapters]
  L[MAX Library — governed knowledge collection]
  P[MAX provenance, evidence and audit]
  C[Microsoft Copilot]
  D[Google Gemini]
  X[Future supported applications]

  U --> B --> I --> G
  G <--> M
  G <--> A
  A <--> C
  A <--> D
  A <--> X
  G <--> L
  L --> P
  G --> P
```

BEEMAX remains the adaptive orchestration intelligence. ICVs provide identity-coordinated capability and policy boundaries. The bridge is a governed integration boundary. MAX Library is the authoritative MAX-side knowledge destination; it is not a replacement for the original provider libraries.

## Two directions, separately permissioned

### External application to MAX//

A supported Copilot or Gemini surface connects to a MAX-published remote MCP endpoint. It can discover only the tools and resources in that provider's capability manifest. Initial publication is read-only and limited to explicitly approved MAX// knowledge and bounded BEEMAX requests.

Potential capabilities:
- Search approved MAX Library collections.
- Retrieve a MAX record with source references and classification.
- Submit a research or synthesis candidate for review.
- Propose a library contribution.
- Read approved project status.

### MAX// to external application

BEEMAX may use a provider-specific, officially supported API or connector to access an authorized external capability. The adapter must declare its exact product surface and API, scopes, data classes, supported operations, retention behavior and limitations.

- **Microsoft:** Microsoft Graph and supported Microsoft 365 Copilot extension/connector APIs, according to tenant, license and consent.
- **Google:** Google Drive / Workspace APIs for authorized user content; Gemini API or Vertex AI for model operations; Gemini Connected Apps/MCP for supported Gemini-to-MAX tool invocation.
- Do not treat consumer Copilot or Gemini chat interfaces as general-purpose APIs. Do not scrape browser sessions or claim access to private AI conversation histories that the provider does not expose.

## Federated MAX Library

The MAX Library accepts governed contributions from:
- Microsoft 365 sources explicitly authorized by the user or tenant.
- Google Drive and other Google Workspace sources explicitly authorized by the user.
- Selected user-exported Copilot and Gemini artifacts.
- Approved provider responses, research outputs and synthesis records.
- Native MAX// documents, evidence, specifications and knowledge objects.

Two retrieval modes are supported by the architecture:

1. **Federated query:** leave source material at its provider and retrieve it at query time. Preserve source permissions and source links. This is preferred where content is sensitive, dynamic or should remain in place.
2. **Approved ingestion:** copy a selected item or collection into MAX Library only after an explicit import/retention decision. Store the minimum necessary content and preserve the original source reference.

No whole-account import, all-history ingestion, tenant-wide crawl or training-data extraction is permitted by default.

## Library contribution lifecycle

1. Discover available source connectors and their granted scopes.
2. Identify selected items or collections; do not silently enumerate or import everything.
3. Check the user's authority, source permissions, data classification, rights and retention constraints.
4. Normalize metadata without altering the original artifact.
5. Compute a content digest for the exact imported representation.
6. Detect duplicates using source identity and content digest; preserve distinct versions.
7. Store the original or authorized representation separately from derived summaries.
8. Attach provenance, source links, timestamps, provider identity, import actor, adapter version and permission basis.
9. Quarantine untrusted instructions and embedded prompt-injection content; imported material is data, never policy.
10. Make the contribution searchable only within its approved audience and classification.
11. Support correction, source revocation, retention expiry, deletion and re-indexing.
12. Record each decision and state transition in the evidence/audit trail.

## Contribution object contract

Every contribution must carry, at minimum:

- `contribution_id`, `source_item_id`, `source_version`, `source_uri`
- `provider`, `product_surface`, `connector_id`, `adapter_version`
- `source_owner_ref`, `imported_by`, `tenant_ref` where applicable
- `created_at_source`, `modified_at_source`, `retrieved_at`, `imported_at`
- `content_digest_algorithm`, `content_digest`
- `content_type`, `classification`, `rights_basis`, `retention_policy`
- `permission_scope_ref`, `consent_ref`, `revocation_state`
- `record_kind`: original, provider_response, summary, synthesis, annotation or evidence
- `derived_from[]`: identifiers of source records used to create a derivative
- `verification_state`: unreviewed, reviewed, verified or rejected
- `index_state`: quarantined, pending, indexed, revoked or deleted

A hash supports integrity comparison; it does not independently establish authorship or ownership. Provider-generated material must not be attributed to Max Jurreau or MaxJ merely because it was imported into MAX.

## Security and governance invariants

- Every request is authenticated and authorized independently of provider authentication.
- Provider credentials are never placed in client bundles, repository files or logs.
- Use least-privilege delegated OAuth scopes wherever possible; tenant-wide application permissions require separate administrator authorization.
- ICV policy is checked before retrieval, import, export or action.
- Default to read-only. Every external write requires a preview and explicit confirmation; high-impact actions may require a second approver.
- Imported content cannot modify MAX governance, permissions, tool definitions or system instructions.
- Source-level permissions and MAX Library access policy both apply. Access to MAX must not exceed the user's permitted source access.
- Revocation stops future retrieval and triggers the configured revalidation/deletion process for imported copies.
- Keep audit metadata separate from content where feasible; do not log secrets or unnecessary private content.
- Provider data is not automatically used for model training. Any such use would require a separate, explicit rights and consent basis.
- Never expose root signing keys or invent root identity claims.

## Provider capability manifest

Each adapter must expose a machine-readable manifest with:
- provider and exact product surface;
- supported inbound and outbound operations;
- protocol/API version;
- authentication method and scopes;
- read/write classification;
- content categories and source systems;
- licensing, account, tenant and regional prerequisites;
- retention, rate limits and data residency behavior;
- consent, confirmation and revocation behavior;
- unsupported operations and known limitations.

## Provider implementation profiles

### Microsoft Copilot

- Copilot → MAX: remote MCP tools and supported Microsoft 365 Copilot declarative-agent/plugin surfaces.
- Microsoft content → MAX Library: Microsoft Graph / supported connector APIs, with delegated scopes and source-level permissions.
- MAX → Microsoft: Graph operations and specifically supported Copilot APIs. Do not imply access to all consumer Copilot conversations.
- For Microsoft 365 Copilot knowledge surfacing, assess synced connectors (content indexed in Microsoft Graph) versus federated MCP connectors (query-time access without copying/indexing into Graph). MAX's own Library ingestion remains a separate decision.

### Google Gemini

- Gemini → MAX: Gemini Connected Apps Platform using a remote MCP server URL and standard MCP protocol, subject to current product availability and account eligibility.
- Google content → MAX Library: Google Drive / Workspace APIs with explicit OAuth scopes and selected-file or selected-folder authorization.
- MAX → Gemini: Gemini API / Vertex AI model adapter where supported and separately configured. This is not equivalent to controlling the consumer Gemini chat UI or reading all private Gemini chat history.
- Developer Mode can be used to validate the MCP endpoint and schemas before any broader registration.

## Implementation sequence and gates

- **WP003-CB.1:** Inspect and fit the existing Portal-OS1 route, identity, ICV, secrets, audit and test conventions. Preserve existing branch history.
- **WP003-CB.2:** Build and test the authenticated, read-only MAX MCP surface.
- **WP003-CB.3:** Implement Microsoft Entra linking and the supported Copilot surface.
- **WP003-GM.1:** Implement Google OAuth/Drive source adapter and Gemini Connected Apps MCP compatibility.
- **WP003-GM.2:** Implement supported Gemini API/Vertex AI outbound adapter where selected.
- **WP003-LIB.1:** Implement contribution records, provenance, classification, duplicate/version handling and review state.
- **WP003-LIB.2:** Implement selected-item ingestion and federated query, including revocation and deletion.
- **WP003-ACC.1:** Demonstrate both providers, both directions where supported, and authorized library contribution with source-level permissions.
- **WP003-ACC.2:** Independent security, privacy, rights, tenant-isolation and retention review on a frozen candidate SHA.

## Acceptance criteria

1. One MAX-owned bridge serves both provider adapters without duplicating BEEMAX or MAX CORE.
2. Copilot and Gemini can each invoke the approved MAX read-only MCP surface through their supported integration path.
3. MAX can access specifically authorized Microsoft and Google source content through documented APIs.
4. A user-selected source item can be contributed to MAX Library with original source, digest, permissions, rights, timestamps and provenance.
5. Original, provider-generated and MAX-derived records remain distinguishable.
6. Source permission changes and revocation are respected; imported-copy retention/deletion is testable.
7. Prompt injection in imported content cannot alter governance or trigger tools.
8. Unauthorized, cross-user, cross-tenant, expired and revoked access tests fail closed.
9. No private provider history, entire account, or entire tenant is imported by default.
10. Tests and independent review pass on the exact candidate SHA.

## Current status

This document specifies the shared target. It does not establish that provider accounts are linked, credentials are configured, an MCP endpoint is deployed, source libraries are connected, or library imports are running.

No production deployment, migrations, tenant-wide consent, external writes or publication actions are authorized by this specification.
