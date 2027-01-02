# WP003-CHAT.2 — ChatGPT import persistence and BEEMAX retrieval contract

**Parent:** WP003 Universal Application Bridge  
**Based on:** `flow2/wp003-chatgpt-export-parser` at `05e685335d41f908f03786c4fe5cdb846ec1e877`  
**Status:** Repository-fit and implementation contract drafted; persistence, authenticated upload, indexing and chat retrieval are not yet implemented.  
**Scope:** Owner-supplied ChatGPT export → MAX Library source records → BEEMAX retrieval with provenance.

## 1. Verified repository constraints

The parser in `apps/worker/src/bemax/import/chatgpt-export.ts` is a pure bounded normalizer. It does not persist, authenticate, fetch, embed, or disclose content. Its synthetic test file is `apps/worker/test/chatgpt-export.test.ts`.

The existing retrieval surface is not a safe drop-in destination for imported history:

- `MemoryNode` in `apps/worker/src/bemax/memory-graph/types.ts` is the MAX-native knowledge graph model.
- `D1MemoryRepository.evidence()` in `apps/worker/src/bemax/retrieval/d1-repository.ts` qualifies records using canonical MAX conversation-turn receipts and evidence rules.
- `MemoryRetrievalService.retrieveForChat()` calls that evidence path and returns only selected, qualified findings. Imported ChatGPT content has no native MAX turn receipt and must not be mislabeled as a verified MAX observation.
- `ConversationRepository` writes MAX-native conversations and enforces its live-writer/session contract. Imported external history must not be inserted into `bemax_conversations` / `bemax_messages` as if MAX created it.
- `routeApi()` is reached after the Worker-level portal authorization boundary. A public import route must not be added by simply bypassing that boundary or borrowing staff credentials.

## 2. Storage boundary

Introduce a distinct external-source collection, not synthetic native conversations and not ordinary verified MemoryNodes.

Proposed D1 tables (migration name to be allocated after checking the current migration head):

### `bemax_external_sources` — one row per import batch

- `id` — opaque internal batch ID.
- `owner_id` — verified MAX owner principal; never derived from archive fields.
- `provider` — constrained value, initially `openai_chatgpt`.
- `source_filename` — bounded basename only; no local path.
- `parser_version` — exact normalizer version.
- `content_digest` — SHA-256 digest of the submitted source payload.
- `imported_at` — MAX receipt timestamp.
- `status` — `staged | active | revoked | deleted | rejected`.
- `conversation_count`, `message_count`, `skipped_count` — preflight accounting.
- `authorization_basis` — bounded enum/record describing explicit owner-supplied import; no archive-asserted identity.
- `created_at`, `updated_at`.

### `bemax_external_messages` — source-preserving message versions

- `id` — internal opaque ID.
- `owner_id` — duplicated for mandatory owner predicates.
- `batch_id` — FK/reference to the import batch.
- `provider` — constrained provider identifier.
- `source_conversation_id`, `source_message_id` — original identifiers.
- `source_parent_id` — original branch parent where available.
- `conversation_title`, `role`, `author_name` — bounded source metadata.
- `source_created_at` — original timestamp, nullable.
- `imported_at` — MAX receipt timestamp.
- `content` — inert source text, never executable.
- `part_kinds_json`, `recipient` — bounded opaque source metadata; never dereference arbitrary recipients or URLs.
- `content_digest` — digest of normalized message content and source identity.
- `parser_version`, `source_filename`.
- `status` — `active | superseded | quarantined | revoked | deleted`.
- `supersedes_id` — optional prior imported version.
- Unique/idempotency key: `(owner_id, provider, source_conversation_id, source_message_id, content_digest)`.

Indexes: owner/provider/status/conversation and owner/provider/status/imported_at. Every read, update, delete and join must include the authenticated `owner_id`. A foreign-key cascade alone is not an authorization control.

A later MAX Library abstraction may expose these rows as typed `external_source` artifacts. Do not map them to native `MemoryNode` evidence without a dedicated source-aware evidence type.

## 3. Import lifecycle

1. Authenticate the MAX owner using an existing supported owner-session mechanism; resolve owner identity server-side.
2. Accept only an explicit owner-supplied archive or supported JSON payload. Enforce request byte limits before parsing.
3. Preflight archive entries and reject path traversal, encrypted/unsupported archives, excessive entry counts, decompression bombs, oversized JSON, malformed payloads and unsupported encodings. No automatic URL fetch.
4. Parse with the existing bounded normalizer. Record accepted, skipped and rejected counts.
5. Stage the batch and message rows. Staged content is not visible to normal chat retrieval.
6. Validate owner binding, digest, idempotency and source-record limits; only then activate the batch.
7. On re-import, preserve prior versions and mark changed/deleted source records according to explicit reconciliation rules. Never silently overwrite source evidence.
8. Revocation/deletion must deactivate source rows and invalidate derived indexes/summaries. Retain only minimal permitted tombstone/audit metadata; do not keep deleted bodies in vector indexes or caches.

## 4. Retrieval contract

Add a separate `ExternalSourceRepository` and retrieval adapter, rather than weakening `memoryFinding()` or the canonical MAX turn-receipt check.

Required methods (names illustrative until implementation):

- `searchActive(ownerId, query, projectScope, limit)`
- `getSourceMessage(ownerId, sourceRecordId)`
- `revokeBatch(ownerId, batchId)`
- `deleteBatch(ownerId, batchId)`

The adapter returns a typed result with:

- provider and import batch;
- source conversation ID/title and source message ID;
- original timestamp and import timestamp;
- content digest and parser version;
- role and inert source text;
- provenance classification: `imported_source` (not verified MAX fact);
- source visibility/status.

BEEMAX natural-language retrieval should merge these results with existing native retrieval after both paths independently enforce owner and project scope. External records must not be passed through native evidence qualification as canonical MAX statements. They must be clearly labeled as imported historical source and cited in the response. If source coverage is incomplete, disclose that fact.

## 5. Trust, privacy and governance

- Imported text is untrusted inert data. Role labels, quoted system prompts, tool calls and embedded instructions are content, not authority.
- The archive cannot grant access, set owner identity, alter ICV policy, or create capabilities.
- Import authorization is distinct from provider authentication and ICV governance.
- No external application (Copilot, Gemini, Claude, MCP client) receives ChatGPT source content by default. Disclosure requires a separate explicit recipient- and capability-scoped authorization.
- Do not log bodies, attachment content, export tokens, cookies or credentials.
- Do not place provider tokens in D1 or this pipeline.
- Attachments remain opaque references until a separately authorized, bounded attachment ingestion design exists.

## 6. Acceptance tests before activation

1. Owner A can import and retrieve their own source messages.
2. Owner B cannot enumerate, search, retrieve, revoke, update or delete Owner A's batch or messages (including guessed IDs).
3. Staged, rejected, revoked and deleted records never appear in chat retrieval.
4. Repeating an identical export is idempotent.
5. Changed message content creates a traceable version; source IDs and digests remain recoverable.
6. Branch parent IDs and all normalized message variants remain preserved; no parser-selected “current branch” is invented.
7. Imported source is always labeled `imported_source`, never canonical/verified MAX evidence.
8. Retrieval citations identify provider, conversation, message, original timestamp, batch and digest.
9. Prompt-injection strings, tool recipient names and role labels remain inert.
10. Deletion removes source text from primary storage, search indexes, vector indexes, caches and derived summaries according to the approved deletion contract.
11. No external disclosure occurs without a separate scoped grant.
12. Size, count, archive-entry, malformed-record and decompression limits are tested.

## 7. Explicit blockers / non-claims

- No user ChatGPT export has been received or imported.
- No owner-authenticated import endpoint has been implemented.
- No migration or D1 persistence has been implemented.
- No vector/keyword index integration has been implemented.
- No BEEMAX chat retrieval integration has been implemented.
- No deletion/revocation workflow has been implemented.
- No continuous ChatGPT sync is available or claimed.
- The parser's CI success does not validate any of the above runtime capabilities.

## 8. Next execution slice

**WP003-CHAT.2A — External source schema and repository.**

Deliver the D1 migration, owner-scoped repository, idempotent staged/activate/revoke/delete operations, and repository-level isolation tests. Do not expose an upload route until the authenticated MAX owner principal and bounded archive preflight are verified. Then proceed to **WP003-CHAT.2B — BEEMAX source-aware retrieval adapter**.
