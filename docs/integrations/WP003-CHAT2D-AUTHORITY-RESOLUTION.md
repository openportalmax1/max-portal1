# WP003-CHAT.2D — Authoritative MAX owner binding gate

**Status:** Design and evidence gate only. No owner mapping is approved or implemented by this document.  
**Parent:** WP003-CHAT.2C / PR #21  
**Branch:** `flow2/wp003-chat2d-owner-authority-gate`

## Purpose

Establish the security decision and acceptance contract required before imported ChatGPT history can be retrieved in live BEEMAX conversations.

The required binding is:

`validated authenticated principal → approved canonical MAX owner → explicitly authorized source scope`

A staff account, customer account, provider account, or ICV record is not automatically a MAX owner principal.

## Repository evidence inspected

- `apps/worker/src/routes/bemax-runtime.ts`: `/api/bemax/chat` authenticates through `staffIdentity()`; the resulting staff ID scopes conversations, native memory retrieval, and provider lineage.
- `apps/worker/src/routes/bemax-console.ts`: console conversation and memory endpoints likewise use `staffIdentity().id`.
- `apps/worker/src/customer-auth.ts`: customer sessions are derived from a verified identity-provider subject and stored as customer accounts. The inspected implementation does not establish a binding from that customer identity to canonical MAX root/owner authority.
- `apps/worker/src/routes/icv-registry.ts`: ICV records are Governor-managed administrative metadata; the API explicitly describes them as not granting capabilities.

These observations do not establish who controls the MAX root authority, nor do they prove that a given staff or customer principal is authorized to act for it.

## Prohibited shortcuts

The resolver must not derive or accept canonical owner identity from:

- request body, query string, URL, archive metadata, or caller-supplied owner ID;
- email address, display name, or a name/email match;
- staff ID, staff JWT, Governor role, or automation credential alone;
- ICV registration, supervisor, permissions, or administrative status alone;
- an unverified provider subject or an imported conversation claim.

No root signature, private key, DID, or cryptographic identifier may be invented or exposed.

## Required authority evidence before implementation

The authorized MAX root/owner authority must provide or approve, through an independently verifiable and auditable channel:

1. The actual root/owner authority and the source of truth that proves its control.
2. The identity-provider issuer and immutable subject format accepted as an authenticated principal.
3. The explicit authorization act that binds that principal to the canonical MAX owner.
4. The canonical owner identifier and its namespace, obtained from the authorized source—not generated from user-supplied input.
5. Who may grant, inspect, revoke, and audit the binding.
6. The revocation semantics and expected propagation to retrieval, indexes, caches, derived summaries, and active sessions.

Until these are supplied and verified, implementation of a live resolver is blocked. A placeholder mapping or hard-coded owner ID would create false assurance and is not acceptable.

## Recovered historical root-identity declaration (not operational proof)

The project owner supplied the following historical governance identification for reconciliation:

| Field | Recovered declaration | Verification status |
|---|---|---|
| Ecosystem | MAX/ | Historical declaration supplied; operational authority unverified |
| Root identity | MAX JURREAU | Historically identified; cryptographic control not verified |
| Designation | Founder / Originating Architect | Historical declaration supplied |
| Root framework | MAX Sovereign Paradigm | Historical declaration supplied |
| Governing authority | MAX/ | Historical declaration supplied; controlling revision unverified |
| Identity framework | MAX Identity Physics | Historical declaration supplied |
| Governance implementation | MAX-GOVERNOR | Implementation/authority binding unverified |
| Identity naming standard | MAX PTNC | Standard/version and enforcement unverified |

**Historical primary reference supplied:** “MAX Sovereign Paradigm,” dated 2026-12-27, described as containing a Root Identity Signature declaration. The supplied Microsoft 365 conversation reference is:
https://m365.cloud.microsoft/chat/conversation/19:wad8ZEb-KoKrXLzmxkzC8zVVGVyHgDZjJ8rgaWNk7Vo1@thread.v2

**Supporting governance reference supplied:** `MAX-GLOBAL-OPERATIONAL-ACTIVATION-001`, issuing authority stated as MAX/, identity standard MAX PTNC, status “Implementation required.” Supplied reference:
https://m365.cloud.microsoft/chat/conversation/19:TsHoOCdjgdeAMvfgPDAWVEpYc2bfgIM22GBtZL_4i381@thread.v2

These are recorded as owner-supplied historical references, not as independently retrieved or verified artifacts. The conversation URLs are not themselves a cryptographic proof, a canonical repository revision, or an operational authorization grant.

### Explicit authority disposition

```yaml
MAX_ROOT_AUTHORITY:
  ecosystem: "MAX/"
  root_identity: "MAX JURREAU"
  designation: "Founder / Originating Architect"
  historical_authority:
    framework: "MAX Sovereign Paradigm"
    governance: "MAX/"
    identity_framework: "MAX Identity Physics"
    governance_implementation: "MAX-GOVERNOR"
    identity_standard: "MAX PTNC"
  historical_source:
    record: "MAX Sovereign Paradigm"
    date: "2026-12-27"
    evidence_status: "owner-supplied historical reference; artifact not independently verified"
  operational_authority:
    approved_source_of_truth: "UNVERIFIED"
    canonical_record_location: "UNVERIFIED"
    approved_repository_revision: "UNVERIFIED"
    founder_authorization_evidence: "PENDING"
    governor_identity_binding: "PENDING"
    authorization_binding: "PENDING"
    cryptographic_verification: "PENDING"
    revocation_controls: "PENDING"
  identity_status: "PARTIAL"
  authority_enforcement: "BLOCKED"
```

### What this resolves—and what it does not

- Resolves the historical identity label to use in the authority-resolution work: **MAX JURREAU**, Founder / Originating Architect, within MAX/.
- Does not establish which repository record or governance revision is controlling.
- Does not prove possession/control of any signing authority or validate a signature.
- Does not identify the immutable authenticated principal that should be bound to the root owner.
- Does not authorize staff, customer, provider, or automation identities to act as the root owner.
- Does not authorize imported ChatGPT data access or external disclosure.

The next verification step is to retrieve the cited source artifacts through an authorized source, record their stable document identifiers/revisions and signature-validation result, and reconcile them against the approved MAX-GOVERNOR source-of-truth record. No secrets are requested or needed.

## Resolver contract after approval

The eventual server-side resolver must:

- accept only a validated authentication context produced by the trusted identity middleware;
- look up the binding in a protected server-side authority store;
- fail closed for missing, ambiguous, suspended, expired, or revoked bindings;
- return a canonical owner principal plus a narrowly scoped authorization result;
- distinguish owner identity from provider consent and source-specific authorization;
- record auditable grant/revoke events without logging credentials or secrets;
- revalidate authorization before committing a turn or disclosing any result;
- make cross-owner access impossible even when a caller changes conversation, source, or owner identifiers.

The resolver must not expose a caller-controlled owner parameter.

## Required tests

- Unauthenticated request is rejected.
- Authenticated principal with no binding is rejected.
- Revoked, suspended, expired, or ambiguous binding is rejected.
- A principal bound to owner A cannot read owner B's native memories or imported sources.
- A request-supplied owner ID cannot alter the resolved owner.
- Staff, customer, provider, and automation identities remain distinct unless separately and explicitly bound.
- Source-scope authorization is checked independently of owner binding.
- Revocation blocks subsequent retrieval and invalidates or excludes affected cached/indexed/derived content.
- Session changes between retrieval and commit prevent stale authorization from being used.
- Audit records identify the grant/revoke authority and event without exposing secrets.

## Safe work permitted before the authority decision

- Preserve separate native and imported retrieval lanes.
- Keep imported ChatGPT content inert, cited, and `unverified`.
- Continue isolated tests and documentation.
- Continue non-sensitive repository and CI verification.
- Do not wire imported retrieval into `/api/bemax/chat`, enable archive ingestion, create an owner mapping, or permit external disclosure.

## Acceptance criteria

- [ ] Root/owner authority and its proof source are independently verified.
- [ ] Canonical owner namespace and identifier are approved by that authority.
- [ ] Identity issuer/subject and explicit binding grant are approved.
- [ ] Grant/revoke/audit ownership and lifecycle are approved.
- [ ] Server-side resolver implemented against the approved source of truth.
- [ ] Cross-owner, revocation, session-race, and source-scope tests pass.
- [ ] Independent security review completed.
- [ ] Only then: connect the two retrieval lanes to natural-language BEEMAX chat.

## Current disposition

**BLOCKED on authoritative owner evidence.** No ChatGPT export has been received or imported, and this work package does not make live history search or the Universal Application Bridge operational.
