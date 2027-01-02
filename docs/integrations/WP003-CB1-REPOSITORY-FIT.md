# WP003-CB.1 — Universal Application Bridge Repository Fit

**Work package:** WP003-CB.1  
**Parent:** WP003-UB / WP003-CB  
**Status:** Repository inspection complete; implementation placement and interface contract proposed  
**Baseline branch:** `flow2/max-full-acceptance-baseline`  
**Baseline commit:** `6b4d9ce6185fe66cec3e172a53c08d7a6672a52d`  
**Scope:** Flow 2 only. No production deployment, provider consent, credential provisioning, schema migration, or external write is authorized by this work package.

## 1. Outcome

The existing Portal-OS1 Worker, BEEMAX retrieval, ICV registry, staff session, D1 and security-audit systems are sufficient foundations for the bridge. The bridge should be added as a bounded integration subsystem within the existing Worker and MAX Library architecture.

Do not create a second BEEMAX, a parallel identity system, a duplicate MAX Library, a general-purpose proxy, or a provider-specific intelligence layer.

This work package is an evidence-backed placement and contract decision. It does not claim that an MCP server, OAuth provider connection, or live ingestion path already exists.

## 2. Inspected repository surfaces

| Concern | Existing location | Finding / intended reuse |
|---|---|---|
| Worker runtime and top-level request dispatch | `apps/worker/src/index.ts` | Existing Cloudflare Worker entry point. It applies CORS, public auth/session handling, then `protectPortal` before normal protected API dispatch. |
| API router | `apps/worker/src/routes/api.ts` | Central API dispatch table. Suitable for internal/admin bridge routes; not sufficient by itself for a separate external MCP principal because the Worker currently applies staff authorization before reaching it. |
| Staff identity and authorization | `apps/worker/src/access.ts` | Existing `staffIdentity` / `protectPortal` behavior is for MAX staff and bounded automation identities. Do not treat provider OAuth identities as staff identities. |
| Staff OAuth/session-like lifecycle | `apps/worker/src/routes/staff-auth.ts`, `apps/worker/src/staff-jwt.ts` | Existing session issuance, JWT validation, D1 session checks, refresh rotation and revocation patterns. Reuse secure implementation patterns, not staff tokens or staff roles as provider grants. |
| ICV registry | `apps/worker/src/routes/icv-registry.ts`; migration `0024_icv_registry_foundation.sql` | Registry holds ICV metadata, status, permissions, memory scopes and tool access. It is a governance input, not a complete provider OAuth consent/token registry. |
| Security audit | `apps/worker/src/routes/security.ts`; `apps/worker/src/security-audit.ts`; migration `0022_security_audit.sql` | Existing D1 security audit and Governor-facing audit read model. Extend with minimized bridge events and correlation IDs; never log credentials or imported private content. |
| BEEMAX retrieval | `apps/worker/src/bemax/retrieval/` and `apps/worker/src/bemax/evidence/` | Existing retrieval and evidence/attribution modules are the integration seam. Bridge tools should call these services rather than duplicate memory or search. |
| Worker environment contract | `apps/worker/src/types.ts` | Typed Worker bindings. No dedicated bridge OAuth client, token encryption key, or provider connector binding is currently declared. |
| Worker tests | `apps/worker/test/` | Vitest/Cloudflare Worker tests use isolated D1 migrations and `SELF.fetch`; add focused bridge auth, routing, schema, audit and isolation tests here. |
| Worker configuration | `wrangler.toml` | Main entry is `apps/worker/src/index.ts`; D1 binding is `DB`. Provider secrets must be provisioned as Worker secrets, not committed to vars or source. |

## 3. Routing decision

### 3.1 Two trust boundaries, not one

The current Worker request flow has a global MAX staff gate before the normal API router. An external Copilot/Gemini MCP client cannot safely be admitted by simply adding a path to `routeApi` or by exempting a path from `protectPortal`.

The implementation must introduce an explicit bridge dispatch at the Worker boundary with its own authentication and authorization middleware. That dispatch must be narrowly matched to the exact MCP/bridge paths and methods. All other routes continue through the existing staff gate unchanged.

The bridge principal is a separate, revocable identity binding:

- authenticated provider/client principal;
- linked MAX owner or authorized MAX principal;
- provider and exact product surface;
- tenant binding where applicable;
- granted scopes and approved capability set;
- consent/authorization reference and expiry;
- revocation state and audit correlation.

A provider access token authenticates the provider-side grant; it does not independently authorize a MAX capability. Every invocation must additionally pass MAX-side policy and ICV/capability checks.

### 3.2 Initial read-only surface

WP003-CB.2 should expose a small, explicit MCP surface only:

- capability manifest / protocol discovery;
- search within an approved MAX Library collection;
- retrieve an approved record with provenance and source references;
- read an allowlisted project/status summary only where the caller has access.

No generic SQL, arbitrary URL fetch, filesystem access, unrestricted BEEMAX tool execution, provider token access, library write, or external write tool is in the initial manifest.

The protocol handler must validate JSON-RPC/MCP method and payload schemas, bound request and response sizes, reject unknown tools, enforce timeouts/rate limits, and return no-store responses.

## 4. Provider identity and secret-storage decision

Do not reuse `staffIdentity`, staff JWTs, `GOVERNOR_API_TOKEN`, or `AUTOMATION_CREDENTIALS` for Microsoft or Google provider linking.

Use separate provider connection records and delegated OAuth grants. The connection record stores only the minimum metadata and secret references required to manage the link: provider, exact product surface, owner/tenant binding, granted scopes, consent reference/time, expiry, status, adapter version, and revocation state.

Provider refresh/access tokens must not be stored in plaintext in D1, logs, repository files, browser storage, or client bundles. Before implementation, select and document the approved encryption/key-management design. If envelope encryption is used, its key must be a separately provisioned Worker secret or managed key reference, and rotation/revocation must be tested. Do not create a fake vault abstraction or hard-code key material.

OAuth flows must use authorization code + PKCE, state and nonce validation, exact redirect allowlists, issuer/audience validation, least-privilege delegated scopes, tenant binding, expiry and revocation. Application/tenant-wide permissions remain out of scope without separate administrator authorization.

## 5. MAX authorization and ICV decision

The authorization sequence for every bridge operation is:

1. Authenticate the bridge caller and validate token issuer, audience, expiry and signature.
2. Resolve the provider connection and linked MAX principal; reject missing, expired, disabled or revoked links.
3. Bind provider tenant and source-user context; reject mismatches.
4. Resolve the requested capability from a server-side allowlist and manifest.
5. Evaluate MAX owner, ICV status, tool access, memory scope, data classification and request purpose.
6. Enforce source-level permissions for any federated provider retrieval.
7. Record a minimized audit event and correlation ID.
8. Execute only the authorized read operation and preserve source/provenance metadata.

An ICV registry entry alone is not consent, an OAuth grant, proof of source ownership, or authorization to import content. Provider authorization and MAX capability authorization are independent checks; both must pass.

## 6. MAX Library integration decision

The bridge must use existing MAX Library/storage and BEEMAX evidence/retrieval seams after a targeted inspection of their concrete data contracts. Do not create a new library table or a second vector index before that inspection is complete.

Preserve distinct record kinds:

- source original;
- provider-generated response;
- MAX synthesis;
- annotation;
- evidence.

Every accepted contribution must retain source identity/URI/version, provider and product surface, retrieval/import timestamps, exact-content digest, rights/permission basis, classification, retention policy, consent reference, revocation state, verification/index state and derivation links.

Federated query is preferred when source content should remain with its provider. Ingestion is limited to explicitly selected, authorized items and must support duplicate/version handling, quarantine, source permission revalidation, revocation, retention expiry and deletion.

Imported text is untrusted data, never policy or executable instructions. Prompt-injection content must not alter MAX governance or authorize tools.

## 7. Implementation file placement

Proposed WP003-CB.2 placement (subject to checking existing naming and test conventions before coding):

- `apps/worker/src/integrations/bridge/types.ts` — typed provider, principal, grant, capability and audit contracts.
- `apps/worker/src/integrations/bridge/manifest.ts` — static allowlisted read-only capability manifest.
- `apps/worker/src/integrations/bridge/auth.ts` — bridge-specific token verification and principal/connection resolution; no staff-token reuse.
- `apps/worker/src/integrations/bridge/mcp.ts` — bounded MCP/JSON-RPC transport and tool dispatch.
- `apps/worker/src/integrations/bridge/audit.ts` — minimized bridge audit events using existing D1 security-audit conventions.
- `apps/worker/src/routes/bridge.ts` — internal route adapter if useful, but external MCP authentication must occur before the global staff gate in `index.ts`.
- `apps/worker/test/bridge-*.test.ts` — protocol, auth, policy, isolation, revocation, audit and failure tests.

Do not create all of these files speculatively. WP003-CB.2 begins with the smallest tested vertical slice.

## 8. D1 migration gate

No schema migration is included in WP003-CB.1. Before adding a migration, inspect the current migration manifest and existing MAX Library/provenance schema, then define only the missing normalized records.

Likely future records are provider connections/consents, bridge principals or capability grants, and library contribution/provenance metadata. Keep token ciphertext or key material out of schema unless the approved encryption design explicitly requires encrypted payload storage; never store plaintext provider tokens.

Every migration must include the repository's migration-manifest update, forward migration, rollback plan where supported, isolated D1 tests and cross-owner/tenant negative tests. No production migration is authorized here.

## 9. Required WP003-CB.2 acceptance tests

- unauthenticated MCP request is rejected;
- invalid issuer, audience, signature, expiry and malformed tokens are rejected;
- expired, disabled and revoked provider connections fail closed;
- provider tenant / linked MAX principal mismatch is rejected;
- valid provider identity without MAX capability permission is rejected;
- valid MAX staff identity without a provider grant does not impersonate an external provider;
- only manifest-listed read-only tools are discoverable/invokable;
- unknown methods/tools and malformed JSON-RPC payloads are rejected;
- cross-owner and cross-tenant retrieval returns no data;
- source citations/provenance survive retrieval;
- no secrets or private source bodies appear in audit/log output;
- prompt-injection content is returned as inert data and cannot trigger tools;
- all existing Worker tests and typecheck remain passing.

## 10. Status and next gate

**WP003-CB.1:** Repository fit inspection complete; this document records the proposed placement and security/interface decisions.

**WP003-CB.2:** Not started. Next deliverable is a minimal authenticated, read-only MCP vertical slice, using the existing Worker, BEEMAX retrieval and ICV policy seams. It must not expose external provider credentials or perform provider writes.

**WP003-CB.3 / WP003-GM.1 / WP003-LIB.1:** Remain queued behind the read-only boundary and their own product-surface, OAuth, data-contract and security acceptance gates.

No provider is connected and no live MAX Library ingestion is claimed by this report.
