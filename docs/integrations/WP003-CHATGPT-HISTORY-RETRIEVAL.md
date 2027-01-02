# WP003 — ChatGPT Conversation History Retrieval and MAX Library Ingestion

**Parent:** Universal Application Bridge / WP003  
**Status:** Required integration design; not yet implemented  
**Repository baseline:** `flow2/max-full-acceptance-baseline` at `6b4d9ce6185fe66cec3e172a53c08d7a6672a52d`  
**Related:** WP003-CB.1 repository fit; WP003-CB.2 read-only bridge; WP003-LIB.1 unified library.

## 1. Requirement

MAX// must be able to retrieve relevant historical ChatGPT conversations and decisions for the authorized owner, not merely conversations created natively inside MAX BEEMAX.

This is a first-class source integration alongside Microsoft Copilot and Google Gemini. It must support:

1. historical retrieval of relevant conversations and attachments where available and authorized;
2. source-aware search across imported conversations and MAX-native knowledge;
3. extraction of decisions, requirements, work packages, project state and evidence with links back to source conversations;
4. incremental contribution of newly selected conversations where a supported, authorized mechanism exists;
5. deletion, revocation and retention handling without losing provenance or silently retaining deleted source content.

This is not a request to scrape private ChatGPT sessions, browser storage, undocumented endpoints, or another person's account.

## 2. Supported source acquisition

For a personal ChatGPT account, the supported baseline acquisition route is the account data export:

- Settings → Data controls → Export data; or
- OpenAI Privacy Portal data request.

OpenAI documents that the export ZIP includes chat history and JSON conversation data (commonly `conversations.json`, with numbered conversation JSON files possible for large exports). Export availability depends on account/workspace type. Personal Free/Go/Plus/Pro accounts are eligible; managed Business/Enterprise/Healthcare workspaces use workspace-owner processes rather than the personal self-service export. Eligible Edu export depends on administrator configuration.

Official guidance:
- https://help.openai.com/en/articles/7260999-exporting-your-chatgpt-history-and-data
- https://help.openai.com/en/articles/20001279-exporting-data-from-a-chatgpt-edu-workspace

Do not represent this export workflow as a live sync API. Do not automate account login or export retrieval. Any future continuous-sync route must be separately established from a documented, authorized provider capability.

## 3. Repository facts and important distinction

The inspected repository already contains MAX-native BEEMAX conversation storage:

- `bemax_conversations` and `bemax_messages` in migration `0014_bemax_intelligence.sql`;
- owner-scoped conversation access in `apps/worker/src/bemax/conversation/repository.ts`;
- owner-scoped knowledge nodes and search in `apps/worker/src/bemax/retrieval/d1-repository.ts`;
- retrieval orchestration in `apps/worker/src/bemax/retrieval/service.ts`.

These tables currently represent native MAX/BEEMAX conversations. Imported ChatGPT conversations must not be silently inserted as if they were MAX-native conversations. Preserve external source identity and origin explicitly, or store them as distinct source/library artifacts with a typed adapter.

The existing `MemoryNode` type supports a `conversation` kind and metadata, but `retrieveForChat` applies evidence qualification and may exclude unqualified imported content. A new import path must therefore explicitly define source qualification and retrieval semantics; simply inserting nodes does not prove that they become available to BEEMAX chat retrieval.

## 4. Import model

Use a staged, owner-scoped import pipeline:

1. **User-controlled acquisition:** user requests and downloads their own ChatGPT export. The export is sensitive; transfer and storage must be protected.
2. **Preflight:** verify archive structure, supported JSON files, size/count limits, malformed records, duplicate export identity and account/source declaration. Do not execute embedded content.
3. **Normalize:** parse conversation IDs, titles, timestamps, message roles, message IDs where present, selected branch/tree structure, content parts and attachment references. Preserve unsupported/multimodal payload references as opaque source metadata; never fabricate missing text.
4. **Quarantine:** stage imported records as untrusted source data. Exclude system/developer instructions and tool payloads from executable policy. Treat prompt-injection content as inert data.
5. **Provenance:** record provider=`openai_chatgpt`, export batch ID, source conversation ID, source message ID, original timestamps, import timestamp, content digest, source filename, account-owner binding, source rights/authorization basis and parser version.
6. **Deduplicate/version:** stable external source IDs plus content digest; repeated imports must be idempotent and detect changed/deleted source records.
7. **Index:** create searchable owner-scoped library artifacts; preserve the source conversation and message links so every retrieved passage can be cited.
8. **Synthesize:** optionally derive MAX decisions, requirements, tasks and project state as separate MAX-authored artifacts linked to source evidence. Never overwrite the source record with a summary.
9. **Revoke/delete:** support removal of imported source content and dependent embeddings/summaries according to the owner request and retention policy, while retaining only legally permitted minimal deletion/audit tombstones.

## 5. Retrieval behavior

Natural-language BEEMAX requests should search across authorized source collections without requiring the user to name a provider or invoke a module.

Retrieval must:
- search MAX-native knowledge plus enabled external source collections;
- default to the current owner and authorized project scope;
- respect source visibility, collection grants and ICV capability checks;
- rank exact decisions and recent project state while preserving older authoritative decisions;
- identify conflicts and supersession rather than flattening history;
- return source citations (conversation title/ID, message ID, timestamp, provider and content digest/reference);
- distinguish verbatim source, imported source, extracted fact, MAX synthesis, inference and verified state;
- provide an honest “not found in imported/authorized sources” result when coverage is incomplete.

The user must not need to repeat context that already exists in the imported and authorized knowledge base. However, the system must not imply that unimported, deleted, unavailable or inaccessible chats have been searched.

## 6. Authorization and privacy

- Bind every import to the verified MAX owner; never infer owner identity from archive contents.
- Import only data supplied by, or explicitly authorized by, that owner.
- Never import another account's or workspace's data without the required authority.
- Separate provider identity from MAX identity and ICV registration.
- Do not expose ChatGPT conversation content to Copilot, Gemini, Claude or any other external application by default.
- External disclosure requires a separate explicit, scoped approval for the specific records/capability and recipient.
- Do not log conversation bodies, export tokens, attachment contents or credentials.
- Provide per-source collection enable/disable, revocation, deletion and retention controls.
- Encrypt sensitive data in transit and at rest using the approved MAX key-management design.

## 7. Incremental updates

The initial implementation is an explicit export/import workflow. Continuous updates are a separate capability and must not be claimed until a documented provider mechanism is available and tested. Until then, re-importing a fresh owner-supplied export can reconcile additions, edits and deletions using stable source IDs and digests.

## 8. Acceptance criteria

- A valid user-supplied export can be preflighted and parsed without executing content.
- Unsupported or malformed records are quarantined with clear counts; no silent loss.
- Import is owner-bound, idempotent and size-bounded.
- Source conversation and message identifiers remain recoverable from every indexed artifact.
- BEEMAX natural-language retrieval finds relevant imported history and returns source citations.
- Cross-owner and cross-project negative tests prove isolation.
- Source, extracted facts and MAX synthesis remain distinct record types.
- Deleted/revoked source records are excluded from retrieval and derived artifacts follow the deletion policy.
- External applications cannot read imported ChatGPT content without explicit scoped disclosure authorization.
- No live ChatGPT history API or continuous sync is claimed absent a documented supported interface.

## 9. Next work package

**WP003-CHAT.1 — ChatGPT export parser and staged import contract.**

Deliver a bounded parser/normalizer, fixture set from synthetic export-shaped data, preflight report, provenance schema proposal and isolated tests. Do not use a real user export until the user explicitly supplies it. Then integrate the staged records with the existing MAX Library/BEEMAX retrieval path under owner scope.

**WP003-CHAT.2 — Unified cross-source retrieval.**

After the ChatGPT import path and Copilot/Gemini adapters share the same provenance contract, implement BEEMAX retrieval across enabled source collections with citation and conflict/supersession behavior.

No ChatGPT export has been received, no historical ChatGPT conversation has been imported into MAX//, and no live ChatGPT sync is active at this stage.
