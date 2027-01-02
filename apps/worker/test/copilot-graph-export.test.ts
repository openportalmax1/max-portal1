import { describe, expect, it } from "vitest";
import { parseCopilotGraphInteractionsJson } from "../src/bemax/import/copilot-graph-export.js";

const options = {
  ownerId: "max-owner",
  expectedUserId: "4db02e4b-d144-400e-b194-53253a34c5be",
  expectedTenantId: "061ea7c2-cc15-418b-bfc0-9f6a7d98011c",
  sourceFilename: "copilot-interactions.json",
  contentDigest: "b".repeat(64),
};
const prompt = (overrides: Record<string, unknown> = {}) => ({
  id: "1732148356886",
  sessionId: "copilot-session-1",
  requestId: "request-1",
  appClass: "IPM.SkypeTeams.Message.Copilot.BizChat",
  interactionType: "userPrompt",
  createdDateTime: "2026-12-01T12:00:00.000Z",
  from: { user: { id: options.expectedUserId, tenantId: options.expectedTenantId, displayName: "MAX User" } },
  body: { contentType: "text", content: "What should be on my radar?" },
  contexts: [],
  attachments: [],
  links: [],
  ...overrides,
});
const response = (overrides: Record<string, unknown> = {}) => ({
  id: "1732148357162",
  sessionId: "copilot-session-1",
  requestId: "request-1",
  appClass: "IPM.SkypeTeams.Message.Copilot.BizChat",
  interactionType: "aiResponse",
  createdDateTime: "2026-12-01T12:00:01.000Z",
  from: { application: { displayName: "Microsoft 365 Copilot" } },
  body: { contentType: "html", content: "<p>Here is the summary.</p><script>doNotRun()</script>" },
  contexts: [{ displayName: "Recent meetings", contextReference: "https://private.example/context" }],
  attachments: [{
    contentType: "application/vnd.microsoft.card.adaptive",
    content: JSON.stringify({ type: "AdaptiveCard", body: [{ type: "TextBlock", text: "Action item: follow up." }] }),
    contentUrl: null,
    name: "Summary card",
  }],
  links: [{ displayName: "Meeting notes", linkUrl: "https://private.example/notes" }],
  ...overrides,
});

describe("Microsoft 365 Copilot Graph Activity Export parser", () => {
  it("pairs user prompts and Copilot responses by session/request IDs", async () => {
    const parsed = await parseCopilotGraphInteractionsJson(JSON.stringify({ value: [response(), prompt()] }), options);
    expect(parsed).toMatchObject({
      ownerId: "max-owner",
      provider: "microsoft_copilot",
      parserVersion: "m365-copilot-graph-v1",
      conversationCount: 1,
      messageCount: 2,
      skippedCount: 0,
    });
    expect(parsed.messages[0]).toMatchObject({
      sourceMessageId: "1732148356886",
      sourceConversationId: "copilot-session-1",
      role: "user",
      authorName: "MAX User",
    });
    expect(parsed.messages[1]).toMatchObject({
      sourceMessageId: "1732148357162",
      role: "assistant",
      authorName: "Microsoft 365 Copilot",
      branchParentId: "1732148356886",
    });
    expect(parsed.messages[1]?.text).toContain("Here is the summary.");
    expect(parsed.messages[1]?.text).toContain("Action item: follow up.");
    expect(parsed.messages[1]?.text).toContain("[Context: Recent meetings]");
    expect(parsed.messages[1]?.text).toContain("[Link: Meeting notes]");
    expect(parsed.messages[1]?.text).not.toContain("private.example");
    expect(parsed.messages[1]?.text).not.toContain("doNotRun");
  });

  it("rejects interactions outside the trusted Entra user or tenant", async () => {
    await expect(parseCopilotGraphInteractionsJson(JSON.stringify({ value: [prompt({
      from: { user: { id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", tenantId: options.expectedTenantId } },
    })] }), options)).rejects.toThrow("outside the authorized Entra user and tenant");
    await expect(parseCopilotGraphInteractionsJson(JSON.stringify({ value: [prompt({
      from: { user: { id: options.expectedUserId, tenantId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa" } },
    })] }), options)).rejects.toThrow("outside the authorized Entra user and tenant");
  });

  it("rejects orphan Copilot responses instead of guessing an owner or parent", async () => {
    await expect(parseCopilotGraphInteractionsJson(JSON.stringify({ value: [response()] }), options))
      .rejects.toThrow("no matching authorized user prompt");
  });

  it("skips unsupported interaction types and rejects duplicate interaction IDs", async () => {
    const ignored = { id: "ignored", sessionId: "s", requestId: "r", interactionType: "other" };
    const parsed = await parseCopilotGraphInteractionsJson(JSON.stringify({ value: [ignored, prompt()] }), options);
    expect(parsed.skippedCount).toBe(1);
    await expect(parseCopilotGraphInteractionsJson(JSON.stringify({ value: [prompt(), prompt()] }), options))
      .rejects.toThrow("Duplicate Copilot Graph interaction ID");
  });

  it("requires trusted owner and Entra identity context", async () => {
    await expect(parseCopilotGraphInteractionsJson(JSON.stringify({ value: [prompt()] }), { ...options, ownerId: " " }))
      .rejects.toThrow("Authenticated MAX owner identity");
    await expect(parseCopilotGraphInteractionsJson(JSON.stringify({ value: [prompt()] }), { ...options, expectedUserId: "not-a-guid" }))
      .rejects.toThrow("Trusted Entra user and tenant IDs");
  });
});
