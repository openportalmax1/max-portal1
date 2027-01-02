# WP003-UB History Export Supplement — Copilot and Gemini conversation archives

**Parent architecture:** Merged PR #11 — `MAX-UNIVERSAL-APPLICATION-BRIDGE.md`, `MAX-COPILOT-BRIDGE.md`, and `MAX-LIBRARY-FEDERATED-CONTRIBUTION.md`.  
**Status:** Supplemental design for user-exported conversation archives only. No Copilot or Gemini account connection is active.
**Base:** ChatGPT external-source storage/retrieval work in PR #19–#21.
**Scope:** OpenAI ChatGPT, Microsoft Copilot, and Google Gemini user-supplied conversation-history exports as three distinct external-source lanes. This is not an API connector or account-linking implementation.

## Relationship to the approved Universal Application Bridge\n\nThis document does not create or replace the Universal Application Bridge, Copilot Bridge, provider adapter architecture, or MAX Library. It specifies only a supplementary ingestion path for user-selected conversation-history exports where a supported provider API does not expose the private chat history. It must use the merged PR #11 provider identity, consent, capability manifest, provenance, retention, revocation, and Library governance contracts. Federated query through supported APIs remains preferred when it can meet the user's purpose without copying source content.\n\nConsumer Copilot and Gemini conversation-history exports are not equivalent to bidirectional provider connectivity. The separately approved work packages `WP003-CB.2`, `WP003-CB.3`, `WP003-GM.1`, and `WP003-LIB.1` remain required for the supported MCP/API and governed Library paths.\n\n## Objective

Allow BEEMAX to retrieve owner-authorized historical conversations from ChatGPT, Copilot, and Gemini through one source-aware interface without merging provider provenance, promoting imported text into native MAX memory, or bypassing MAX owner authorization.

## Provider lanes

| Provider key | Preferred acquisition | Export/parser boundary | Current status |
|---|---|---|---|
| `openai_chatgpt` | User-supplied ChatGPT data export | Existing `conversations.json` normalizer | Parser exists; import not performed |
| `microsoft_copilot` | User-supplied official activity-history download where eligible; otherwise a user-supplied transcript file | Dedicated Copilot CSV parser and separate Microsoft 365 Graph Activity Export parser | Provisional parsers and synthetic tests in draft PR #39; real export validation pending |
| `google_gemini` | Google Takeout export of My Activity → Gemini Apps | Dedicated Takeout My Activity JSON parser; HTML pending | Provisional JSON parser in draft PR #39; real export validation pending |

### Microsoft Copilot acquisition constraints

Microsoft documents a Copilot Activity Export API for Microsoft 365 Copilot tenants. It returns user prompts and Copilot responses across supported Microsoft 365 app classes, using the Microsoft Graph endpoint `/v1.0/copilot/users/{id}/interactionHistory/getAllEnterpriseInteractions`. It requires a Microsoft 365 Copilot license and the tenant-wide application permission `AiEnterpriseInteraction.Read.All`; delegated permissions are not supported. This is an administrator-approved enterprise path, not a consumer API. The parser requires a trusted Entra user ID and tenant ID and rejects any prompt outside that binding. The API does not support delta queries and does not retrieve Copilot Studio agent interactions. For personal Copilot accounts, Microsoft's privacy dashboard documents CSV export; the provisional CSV parser in draft PR #39 requires recognizable prompt/response headers and rejects unknown schemas. The separate Graph Activity Export parser in draft PR #39 accepts only an explicitly supplied JSON response and requires trusted Entra user and tenant IDs. Neither parser has been validated against a real owner export. No UI scraping or undocumented endpoint is used.

- Accept only an archive or transcript that the owner explicitly supplies.
- Record whether the input is an official account activity export or a user-created per-conversation transcript.
- Do not ingest a Copilot share link as if it were private. Microsoft warns that a conversation share link can be accessed by anyone who has the link.
- For work/school Copilot, any organizational export must come through an administrator-authorized compliance/eDiscovery process; this consumer import lane must not attempt to retrieve tenant data.

Official references:
- https://support.microsoft.com/en-us/microsoft-copilot/conversation-history-in-microsoft-copilot
- https://support.microsoft.com/en-us/privacy/microsoft-copilot/activity-history
- https://support.microsoft.com/en-us/microsoft-365-copilot/troubleshoot-content-copilot-app

### Google Gemini acquisition constraints

Google documents Gemini Apps data export through Google Takeout. To include chats and prompts, the export must include My Activity and select Gemini Apps activity; the standalone Gemini product selection is for other Gemini data and is not treated as the chat-history source. Google Takeout supports ZIP/TGZ archives and JSON/HTML activity formats. The activity log may not preserve a stable conversation grouping, so the parser groups only when a stable Gemini conversation ID is present.

- Accept only the owner-supplied Takeout archive or extracted Gemini Apps activity file.
- Preserve source activity identifiers, event timestamps, conversation grouping when present, and export metadata.
- Do not assume chats exist in the export if Keep Activity was disabled, the user selected a different Google account, or the activity is otherwise absent.
- Do not use undocumented Gemini APIs or scrape authenticated browser state.

Official reference:
- https://support.google.com/gemini/answer/16920332

## Shared normalized record contract

All provider parsers must emit the same normalized record envelope, while retaining provider-specific metadata separately:

- `provider`: one of `openai_chatgpt`, `microsoft_copilot`, `google_gemini`.
- `sourceConversationId` and `sourceMessageId`: stable source identifiers where available; otherwise deterministic IDs derived from the source archive digest and source record position, explicitly marked as synthesized.
- `sourceParentId`: provider parent/branch identifier where present; null otherwise.
- `conversationTitle`, `role`, `authorName`, `sourceCreatedAt`, `content`, `partKinds`, `recipient`.
- `sourceFilename`, `parserVersion`, `contentDigest`, `importedAt`.
- `sourceMetadata`: bounded provider-specific metadata; never executable instructions or authorization claims.

No parser may silently drop unsupported attachment or multimodal parts. It may retain safe metadata and an opaque part-kind marker, with explicit skipped/opaque counts. Parsers must enforce archive, message, text, nesting, part-count, and decompression limits before persistence.

## Trust, ownership, and retrieval

1. Resolve the owner exclusively from a validated authenticated MAX principal and an approved server-side binding; never from request fields, archive contents, provider profile names, email addresses, or conversation claims.
2. Keep provider consent, owner identity, and per-source authorization as separate decisions.
3. Stage imports as quarantined records. Activate only after completeness, digest, source scope, and owner authorization checks pass.
4. Imported text is inert quoted source data, always classified `imported_source` with trust `unverified`; it cannot become a native MemoryNode/Finding by coercion or automatic promotion.
5. Retrieval results carry provider, archive digest, parser version, source conversation/message IDs, and citation metadata.
6. Revoke must block subsequent retrieval and invalidate/exclude indexes, caches, derived summaries, and active sessions.
7. Native MAX memory and the three imported provider lanes remain separate in BEEMAX context composition.

## Persistence and migration requirements

The current ChatGPT schema restricts `provider` to `openai_chatgpt`. Do not widen application types alone. A follow-on migration must deliberately widen the database provider constraint (with a reversible, tested table rebuild or equivalent safe migration) and preserve existing rows, foreign keys, unique constraints, indexes, and rollback semantics.

Provider-specific parser PRs must not write to production or preview D1 as part of fixture development. Tests use isolated D1 only.

## Required provider fixtures and tests

- ChatGPT: current export shape, branching, malformed messages, duplicate IDs, opaque multimodal parts.
- Copilot: at least one owner-supplied official export fixture with personal fields redacted; one transcript fixture; unsupported/unknown format rejection.
- Gemini: Takeout My Activity Gemini Apps JSON and HTML fixtures; missing activity; malformed events; synthesized-ID determinism.
- Cross-provider: identical conversation IDs across providers remain distinct; identical content across providers remains separately attributed.
- Security: archive owner claims ignored; cross-owner reads rejected; imported prompt-injection text inert; source-specific revocation works; no share-link dereference; no tenant/workspace data access.
- Bounds: archive size, decompressed size, message count, text length, part count, nesting depth, and metadata length.

## Acceptance gates

- [ ] Copilot and Gemini fixtures are obtained from actual owner-controlled exports/transcripts.
- [ ] Parsers are versioned, bounded, deterministic, and tested against fixtures.
- [ ] Migration supports all three provider keys and has rollback/reapply coverage.
- [ ] Shared repository and retrieval adapters preserve provider provenance.
- [ ] Independent security review passes.
- [ ] MAX owner binding and source authorization are verified.
- [ ] User explicitly supplies/authorizes each source export.
- [ ] Only then may imported retrieval be connected to live natural-language BEEMAX chat.

## Current disposition

ChatGPT has a parser and isolated storage/retrieval implementation under review. Copilot and Gemini are specified but not yet implemented or imported. The owner-authority gate remains blocking for live BEEMAX retrieval. No external account has been connected by this work package.
