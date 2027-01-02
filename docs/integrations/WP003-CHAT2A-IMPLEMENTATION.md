# WP003-CHAT.2A — External ChatGPT source persistence

**Parent contract:** WP003-CHAT.2 / PR #18  
**Implementation branch:** `flow2/wp003-chat2a-external-source-store`  
**Status:** D1 schema and repository implementation drafted; CI verification pending. No upload route or production migration is authorized by this slice.

## Delivered in this slice

- `apps/worker/d1/migrations/0061_bemax_external_sources.sql` creates distinct batch and message tables. It does not write into MAX-native `bemax_conversations`, `bemax_messages`, or `bemax_memory_nodes`.
- `apps/worker/d1/rollbacks/0061_bemax_external_sources.down.sql` provides a manual rollback script.
- `apps/worker/src/bemax/import/external-source-repository.ts` implements staging, idempotent export-digest detection, activation, revocation, hard deletion, owner-scoped retrieval and simple bounded text search.
- `apps/worker/src/bemax/import/external-source-repository.test.ts` covers staged invisibility, activation, cross-owner isolation, idempotency, revocation/deletion and count validation.

## Identity boundary — verified limitation

The Worker has a server-side `staffIdentity()` principal used by the existing BEEMAX console. The repository also has a separate `customer()` session principal used by customer authentication. The inspected BEEMAX console routes currently authorize with `staffIdentity()`; this is not proof that the signed-in customer or ChatGPT-export owner maps to the same MAX owner principal.

Therefore this slice deliberately exposes no HTTP import route and does not choose between staff and customer identity. A future route must resolve an approved MAX owner principal server-side, bind that identity to the import consent, and ignore any owner identifier supplied in the archive or request body. The repository's `ownerId` argument is a trusted internal parameter, not an authentication mechanism.

## Data and lifecycle guarantees

- Every batch/message read and mutation includes the owner identifier; message lookups additionally join the batch on both batch ID and owner ID.
- Staged content is excluded from active search and direct retrieval.
- Activation succeeds only when the staged message count equals the declared batch message count.
- Revocation immediately excludes a batch and its messages from active retrieval.
- Hard deletion removes message bodies and the batch row. Vector indexes, caches and derived summaries are not yet integrated, so no claim of complete downstream erasure is made.
- The unique export digest is scoped by owner/provider; message deduplication is scoped within a batch so unchanged messages can be preserved across distinct export versions.
- The schema stores source role, timestamps, branch parent, provider, source IDs, parser version, filename, import timestamp and content digest.

## Explicit non-claims

No export has been received or imported. No authenticated import endpoint, archive preflight, provider OAuth, vector indexing, BEEMAX chat retrieval, cross-app disclosure, continuous sync or production D1 migration has been implemented. Imported text remains untrusted inert source content.

## Next gate

**WP003-CHAT.2B — Source-aware BEEMAX retrieval adapter.** Before exposing import, separately resolve and approve the MAX owner principal and bounded archive preflight. The retrieval adapter must label all returned content `imported_source`, cite its provenance and never promote it to canonical MAX evidence.
