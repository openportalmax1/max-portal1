import { describe, expect, it } from "vitest";
import type { MemoryNode } from "../src/bemax/memory-graph/types";
import type { ImportedSourceFinding } from "../src/bemax/retrieval/external-source-adapter";
import { composeBemaxRetrievalLanes } from "../src/bemax/retrieval/source-lanes";

const nativeMemory: MemoryNode = {
  id: "native-1",
  ownerId: "max-owner-1",
  type: "decision",
  label: "Native decision",
  content: "A decision recorded in MAX.",
  createdAt: "2027-01-01T00:00:00.000Z",
};

const importedSource: ImportedSourceFinding = {
  classification: "imported_source",
  trust: {
    status: "unverified",
    reason: "Owner-supplied historical content; not a canonical MAX observation or independently verified fact.",
    executable: false,
  },
  citation: {
    id: "external-source:batch-1:conversation-1:message-1",
    provider: "openai_chatgpt",
    batchId: "batch-1",
    sourceFilename: "conversations.json",
    sourceConversationId: "conversation-1",
    sourceMessageId: "message-1",
    sourceParentId: null,
    conversationTitle: "Historical decision",
    role: "assistant",
    authorName: "assistant",
    sourceCreatedAt: "2026-12-01T00:00:00.000Z",
    importedAt: "2027-01-02T00:00:00.000Z",
    parserVersion: "chatgpt-export-v1",
    contentDigest: "a".repeat(64),
  },
  text: "A historical statement from an imported archive.",
};

describe("composeBemaxRetrievalLanes", () => {
  it("keeps native memories and imported sources in separate lanes", () => {
    const result = composeBemaxRetrievalLanes([nativeMemory], [importedSource]);

    expect(result.nativeMemories).toEqual([nativeMemory]);
    expect(result.importedSources).toEqual([importedSource]);
    expect(result.importedSources[0]?.classification).toBe("imported_source");
    expect(result.importedSources[0]?.trust.status).toBe("unverified");
  });

  it("does not mutate the input arrays or merge their records", () => {
    const native = [nativeMemory];
    const imported = [importedSource];
    const result = composeBemaxRetrievalLanes(native, imported);

    expect(result.nativeMemories).not.toBe(native);
    expect(result.importedSources).not.toBe(imported);
    expect(native).toHaveLength(1);
    expect(imported).toHaveLength(1);
    expect(result.nativeMemories[0]).not.toHaveProperty("citation");
    expect(result.importedSources[0]).not.toHaveProperty("ownerId");
    expect(result.importedSources[0]).not.toHaveProperty("type");
  });

  it("allows either lane to be empty without changing the other lane", () => {
    expect(composeBemaxRetrievalLanes([], [importedSource])).toMatchObject({
      nativeMemories: [],
      importedSources: [importedSource],
    });
    expect(composeBemaxRetrievalLanes([nativeMemory], [])).toMatchObject({
      nativeMemories: [nativeMemory],
      importedSources: [],
    });
  });
});
