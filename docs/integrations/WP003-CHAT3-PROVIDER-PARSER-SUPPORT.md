# WP003-CHAT.3 — Copilot and Gemini export parser support

**Parent:** WP003-UB provider bridge and PR #11.  
**Persistence parent:** WP003-UB History Archive / provider persistence PR #37.  
**Status:** Provisional parsers with synthetic fixtures only. Real owner-supplied exports are still required before declaring provider-format compatibility.

## Microsoft Copilot

Microsoft's privacy dashboard supports exporting personal Copilot activity history as CSV. This parser currently targets that personal-account CSV only; separate Copilot in Microsoft 365 apps / Copilot Chat exports and work/school tenant exports require separate fixtures and authorization. It recognizes prompt/response header aliases and does not assume Microsoft has published a stable CSV schema.

- The parser requires recognizable prompt and response columns; unknown schemas are rejected.
- It preserves a stable conversation/session identifier when present. Without one, each row is an isolated conversation; it does not guess grouping.
- Each row is normalized to a user prompt and Copilot response, preserving timestamps and message/record IDs when present.
- Work/school or tenant exports require an administrator-authorized path and are not fetched by this parser.
- No browser scraping, share-link dereference, Graph API chat-history assumption, or hidden endpoint is used.

Official export guidance: https://support.microsoft.com/en-us/privacy/manage-your-copilot-activity-history-in-the-privacy-dashboard

## Microsoft 365 Copilot Graph export

Microsoft documents the Copilot Activity Export API at `GET /v1.0/copilot/users/{id}/interactionHistory/getAllEnterpriseInteractions`. It returns paired `userPrompt` and `aiResponse` records with session IDs, request IDs, timestamps, body content, contexts, attachments, and links.

- Requires a Microsoft 365 Copilot licence with the Graph-grounded chat service plan.
- Requires application permission `AiEnterpriseInteraction.Read.All`; delegated user permissions are not supported.
- This is tenant-wide application authority. It must not be enabled without explicit tenant-administrator consent, a validated Entra user/tenant binding, audit controls, and server-side filtering to the authorized user.
- The parser requires trusted MAX owner, Entra user ID, and tenant ID inputs. It verifies each user prompt against that exact user/tenant and pairs responses by `sessionId` + `requestId`.
- HTML and adaptive-card text are sanitized/extracted; attachment URLs and context links are never dereferenced.
- The API does not support delta queries and does not retrieve Copilot Studio agent interactions. Only returned supported app classes are ingested.
- The parser handles API response JSON only; it does not acquire tokens or call Microsoft Graph.

Official API and permission requirements: https://learn.microsoft.com/en-us/microsoft-365/copilot/extensibility/api/ai-services/interaction-export/aiinteractionhistory-getallenterpriseinteractions

## Google Gemini

Google Takeout exports Gemini Apps activity through **My Activity → Gemini Apps**. The standalone Gemini product selection is for other Gemini data and should not be treated as a complete chat export.

- The parser accepts JSON activity arrays and normalizes prompt titles plus response HTML from `safeHtmlItem`.
- It strips active HTML/script/style content and never dereferences images, attachments, or links.
- If a stable Gemini `/app/<id>` URL or conversation identifier exists, records are grouped by that identifier.
- If no stable identifier exists, each activity is kept as its own conversation. Timestamp proximity is never used to guess grouping.
- Unknown or generic activity records are skipped or rejected rather than misclassified as user prompts.

Official export guidance: https://support.google.com/gemini/answer/16920332

## Trust and ingestion boundary

All provider parsers:
- require an owner ID supplied by a trusted MAX caller, never from the export;
- require the SHA-256 digest of the complete source archive;
- enforce archive, row/activity, field, message, and total-text bounds;
- preserve source identifiers and per-message SHA-256 digests;
- emit the shared external-source batch contract with explicit provider keys;
- do not persist, authorize, index, or activate records themselves.

Imported text remains inert `imported_source` content and is not promoted to native MemoryNodes or Findings. The caller must stage it through the external-source repository, obtain separate source authorization, and retain the source-specific revocation and owner-isolation controls.

## Fixture and release gates

The current tests use synthetic fixtures shaped around the documented export descriptions. They do **not** establish compatibility with every current or future Microsoft CSV, Graph interaction response, or Google Takeout schema.

- [ ] Validate against an actual, owner-supplied personal Copilot CSV with personal data redacted.
- [ ] Validate the Graph parser against an actual, administrator-authorized Microsoft 365 Copilot interaction export with personal data redacted; verify prompt identity and response pairing against the returned schema.
- [ ] Validate against an actual, owner-supplied Gemini My Activity JSON archive with personal data redacted.
- [ ] Record detected headers/schema version and parser output counts for each real fixture.
- [ ] Add sanitized fixtures to tests only after owner approval and privacy review.
- [ ] Keep parsers in provisional status until those fixtures pass.
- [ ] Keep live retrieval blocked until MAX owner authority and provider/source authorization are verified.
