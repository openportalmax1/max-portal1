import { applyD1Migrations, env } from "cloudflare:test";
import type { D1Migration } from "@cloudflare/vitest-plugin";
import { beforeAll, describe, expect, it } from "vitest";
import type { Env } from "../src/types";
import { ExternalSourceRepository, type ExternalSourceBatchInput } from "../src/bemax/import/external-source-repository";

const bindings = env as unknown as Env & { TEST_MIGRATIONS: D1Migration[] };
const repository = () => new ExternalSourceRepository(bindings.DB);
const digest = (char: string) => char.repeat(64);

function input(ownerId: string, text = "A historical decision"): ExternalSourceBatchInput {
  return {
    ownerId,
    sourceFilename: "conversations.json",
    parserVersion: "chatgpt-export-v1",
    contentDigest: digest("a"),
    conversationCount: 1,
    messageCount: 1,
    skippedCount: 0,
    importedAt: "2027-01-02T00:00:00.000Z",
    messages: [{
      sourceConversationId: "source-conversation-1",
      sourceMessageId: "source-message-1",
      branchParentId: "parent-0",
      role: "assistant",
      authorName: "assistant",
      createdAt: "2026-12-01T12:00:00.000Z",
      text,
      partKinds: ["text"],
      recipient: null,
      conversationTitle: "Bridge decision",
      contentDigest: digest(text === "A historical decision" ? "b" : "c"),
    }],
  };
}

beforeAll(async () => {
  await applyD1Migrations(bindings.DB, bindings.TEST_MIGRATIONS);
});

describe("ExternalSourceRepository", () => {
  it("keeps staged records invisible until the owner activates the batch", async () => {
    const repo = repository();
    const staged = await repo.stageBatch(input("owner-alpha"));
    expect(staged.created).toBe(true);
    expect(staged.batch.status).toBe("staged");
    expect(await repo.searchActive("owner-alpha", "historical")).toEqual([]);

    expect(await repo.activateBatch("owner-alpha", staged.batch.id)).toBe(true);
    const found = await repo.searchActive("owner-alpha", "historical");
    expect(found).toHaveLength(1);
    expect(found[0]).toMatchObject({
      provider: "openai_chatgpt",
      sourceConversationId: "source-conversation-1",
      sourceMessageId: "source-message-1",
      sourceParentId: "parent-0",
      content: "A historical decision",
      contentDigest: digest("b"),
    });
  });

  it("does not allow another owner to enumerate, read, revoke, or delete a batch", async () => {
    const repo = repository();
    const staged = await repo.stageBatch({ ...input("owner-alpha"), contentDigest: digest("d") });
    await repo.activateBatch("owner-alpha", staged.batch.id);
    const message = (await repo.searchActive("owner-alpha", "historical"))[0]!;
    expect(await repo.getBatch("owner-beta", staged.batch.id)).toBeNull();
    expect(await repo.getActiveMessage("owner-beta", message.id)).toBeNull();
    expect(await repo.searchActive("owner-beta", "historical")).toEqual([]);
    expect(await repo.revokeBatch("owner-beta", staged.batch.id)).toBe(false);
    expect(await repo.deleteBatch("owner-beta", staged.batch.id)).toBe(false);
    expect((await repo.getBatch("owner-alpha", staged.batch.id))?.status).toBe("active");
  });

  it("is idempotent for the same owner, provider, and export digest", async () => {
    const repo = repository();
    const first = await repo.stageBatch({ ...input("owner-idempotent"), contentDigest: digest("e") });
    const second = await repo.stageBatch({ ...input("owner-idempotent"), contentDigest: digest("e") });
    expect(first.created).toBe(true);
    expect(second.created).toBe(false);
    expect(second.batch.id).toBe(first.batch.id);
    expect(await bindings.DB.prepare(
      "SELECT COUNT(*) AS count FROM bemax_external_sources WHERE owner_id=? AND content_digest=?",
    ).bind("owner-idempotent", digest("e")).first<{ count: number }>()).toMatchObject({ count: 1 });
  });

  it("revocation removes messages from active retrieval and deletion removes source bodies", async () => {
    const repo = repository();
    const staged = await repo.stageBatch({ ...input("owner-lifecycle"), contentDigest: digest("f") });
    await repo.activateBatch("owner-lifecycle", staged.batch.id);
    expect(await repo.searchActive("owner-lifecycle", "historical")).toHaveLength(1);
    expect(await repo.revokeBatch("owner-lifecycle", staged.batch.id)).toBe(true);
    expect(await repo.searchActive("owner-lifecycle", "historical")).toEqual([]);
    expect(await repo.getBatch("owner-lifecycle", staged.batch.id)).toMatchObject({ status: "revoked" });
    expect(await repo.deleteBatch("owner-lifecycle", staged.batch.id)).toBe(true);
    expect(await repo.getBatch("owner-lifecycle", staged.batch.id)).toBeNull();
  });

  it("rejects a batch whose supplied counts do not match its bounded message set", async () => {
    const repo = repository();
    await expect(repo.stageBatch({ ...input("owner-invalid"), messageCount: 2 })).rejects.toThrow("counts are inconsistent");
  });
});
