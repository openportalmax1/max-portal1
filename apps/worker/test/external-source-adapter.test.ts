import { describe, expect, it, vi } from "vitest";
import type { ExternalSourceMessage } from "../src/bemax/import/external-source-repository.js";
import { ExternalSourceRetrievalAdapter } from "../src/bemax/retrieval/external-source-adapter.js";

function source(overrides: Partial<ExternalSourceMessage> = {}): ExternalSourceMessage {
  return {
    id: "row-1",
    batchId: "batch-1",
    provider: "openai_chatgpt",
    sourceConversationId: "conversation-1",
    sourceMessageId: "message-1",
    sourceParentId: "parent-0",
    conversationTitle: "Bridge architecture decision",
    role: "assistant",
    authorName: "assistant",
    sourceCreatedAt: "2026-12-01T12:00:00.000Z",
    importedAt: "2027-01-02T00:00:00.000Z",
    content: "We decided to preserve imported history as source material.",
    partKinds: ["text"],
    recipient: null,
    contentDigest: "b".repeat(64),
    parserVersion: "chatgpt-export-v1",
    sourceFilename: "conversations.json",
    ...overrides,
  };
}

describe("ExternalSourceRetrievalAdapter", () => {
  it("returns explicitly imported, unverified source records with complete citations", async () => {
    const searchActive = vi.fn().mockResolvedValue([source()]);
    const adapter = new ExternalSourceRetrievalAdapter({ searchActive });
    const result = await adapter.retrieve("bridge architecture", "owner-1");

    expect(searchActive).toHaveBeenCalledWith("owner-1", "bridge architecture", 20);
    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({
      classification: "imported_source",
      trust: {
        status: "unverified",
        executable: false,
      },
      citation: {
        provider: "openai_chatgpt",
        batchId: "batch-1",
        sourceFilename: "conversations.json",
        sourceConversationId: "conversation-1",
        sourceMessageId: "message-1",
        sourceParentId: "parent-0",
        parserVersion: "chatgpt-export-v1",
        contentDigest: "b".repeat(64),
      },
      text: "We decided to preserve imported history as source material.",
    });
  });

  it("requires an owner and does not search for blank queries", async () => {
    const searchActive = vi.fn().mockResolvedValue([]);
    const adapter = new ExternalSourceRetrievalAdapter({ searchActive });
    await expect(adapter.retrieve("history", " ")).rejects.toThrow("Authenticated MAX owner identity");
    expect(await adapter.retrieve("  ", "owner-1")).toEqual([]);
    expect(searchActive).not.toHaveBeenCalled();
  });

  it("bounds query and result limits and forwards owner scope unchanged", async () => {
    const searchActive = vi.fn().mockResolvedValue([]);
    const adapter = new ExternalSourceRetrievalAdapter({ searchActive });
    await adapter.retrieve("x".repeat(600), "owner-verified", 500);
    expect(searchActive).toHaveBeenCalledWith("owner-verified", "x".repeat(500), 100);
  });

  it("does not expose MAX-native evidence status or MemoryNode fields", async () => {
    const adapter = new ExternalSourceRetrievalAdapter({ searchActive: async () => [source()] });
    const [finding] = await adapter.retrieve("bridge", "owner-1");
    expect(finding).not.toHaveProperty("evidence.status", "verified");
    expect(finding).not.toHaveProperty("ownerId");
    expect(finding).not.toHaveProperty("type");
    expect(finding?.classification).toBe("imported_source");
  });
});
