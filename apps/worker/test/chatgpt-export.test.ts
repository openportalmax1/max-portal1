import { describe, expect, it } from "vitest";
import { parseChatGPTExport } from "../src/bemax/import/chatgpt-export.js";

const fixture = [{
  id: "chat-1",
  title: "MAX bridge decisions",
  create_time: 1_700_000_000,
  update_time: 1_700_000_010,
  mapping: {
    root: { id: "root", parent: null, message: null },
    userNode: { id: "user-node", parent: "root", message: {
      id: "message-user", author: { role: "user" }, create_time: 1_700_000_001,
      content: { content_type: "text", parts: ["Build the bridge", " with provenance"] },
    } },
    assistantNode: { id: "assistant-node", parent: "userNode", message: {
      id: "message-assistant", author: { role: "assistant" }, create_time: 1_700_000_002,
      content: { content_type: "text", parts: ["Preserve source attribution."] },
    } },
    alternate: { id: "alternate", parent: "userNode", message: {
      id: "message-alternate", author: { role: "assistant" }, create_time: 1_700_000_003,
      content: { content_type: "text", parts: [{ content_type: "image_asset_pointer" }] },
      recipient: "browser",
    } },
  },
}];

describe("parseChatGPTExport", () => {
  it("normalizes messages, timestamps, and every branch without executing content", () => {
    const result = parseChatGPTExport(fixture);
    expect(result.conversationCount).toBe(1);
    expect(result.messageCount).toBe(3);
    expect(result.conversations[0]?.provider).toBe("openai_chatgpt");
    expect(result.conversations[0]?.messages.map((message) => message.sourceMessageId)).toEqual([
      "message-user", "message-assistant", "message-alternate",
    ]);
    expect(result.conversations[0]?.messages[0]?.text).toBe("Build the bridge\n with provenance");
    expect(result.conversations[0]?.messages[2]?.partKinds).toEqual(["image_asset_pointer"]);
    expect(result.conversations[0]?.messages[2]?.recipient).toBe("browser");
  });

  it("is idempotent for duplicate conversation and message identifiers", () => {
    const duplicated = [...fixture, fixture[0]];
    const result = parseChatGPTExport(duplicated);
    expect(result.conversationCount).toBe(1);
    expect(result.messageCount).toBe(3);
  });

  it("rejects malformed records and missing conversation IDs", () => {
    expect(() => parseChatGPTExport([null])).toThrow("Invalid ChatGPT conversation record");
    expect(() => parseChatGPTExport([{ mapping: {} }])).toThrow("missing a valid source ID");
  });

  it("enforces message and total text bounds", () => {
    expect(() => parseChatGPTExport(fixture, { maxMessages: 2 })).toThrow("message count limit");
    expect(() => parseChatGPTExport(fixture, { maxTextCharsPerMessage: 5 })).toThrow("per-message text limit");
    expect(() => parseChatGPTExport(fixture, { maxTotalTextChars: 10 })).toThrow("total text limit");
  });

  it("rejects invalid limits", () => {
    expect(() => parseChatGPTExport(fixture, { maxMessages: 0 })).toThrow("Invalid import limit");
  });
});
