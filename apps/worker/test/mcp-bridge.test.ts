import { applyD1Migrations, createExecutionContext, env, waitOnExecutionContext } from "cloudflare:test";
import type { D1Migration } from "@cloudflare/vitest-plugin";
import { beforeAll, describe, expect, it } from "vitest";
import worker from "../src/index";
import type { Env } from "../src/types";
import { D1MemoryRepository } from "../src/bemax/retrieval/d1-repository";

const bindings = env as unknown as Env & { TEST_MIGRATIONS: D1Migration[] };
const repository = new D1MemoryRepository(bindings.DB);

beforeAll(async () => {
  await applyD1Migrations(bindings.DB, bindings.TEST_MIGRATIONS);
  await repository.save({ id: "bridge-owner-record", ownerId: "governor", type: "evidence", label: "Owner record",
    content: "MAX bridge synthetic owner-scoped knowledge", createdAt: "2027-01-01T00:00:00.000Z" });
  await repository.save({ id: "bridge-other-record", ownerId: "another-owner", type: "evidence", label: "Private record",
    content: "This record belongs to another owner", createdAt: "2027-01-01T00:00:00.000Z" });
});

async function callMcp(body: unknown, token = "synthetic-test-token") {
  const ctx = createExecutionContext();
  const response = await worker.fetch(new Request("https://portal.test/api/mcp", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", "MCP-Protocol-Version": "2025-03-26", Accept: "application/json, text/event-stream" },
    body: JSON.stringify(body),
  }), bindings, ctx);
  await waitOnExecutionContext(ctx);
  return response;
}

describe("MAX// read-only MCP bridge", () => {
  it("requires authenticated MAX identity", async () => {
    const response = await callMcp({ jsonrpc: "2.0", id: 1, method: "initialize" }, "");
    expect(response.status).toBe(401);
  });

  it("publishes the protocol handshake and read-only owner knowledge tools", async () => {
    const initialized = await callMcp({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-03-26", capabilities: {}, clientInfo: { name: "test", version: "1" } } });
    expect(initialized.status).toBe(200);
    expect(await initialized.json()).toMatchObject({ jsonrpc: "2.0", id: 1, result: {
      protocolVersion: "2025-03-26", capabilities: { tools: { listChanged: false } },
      serverInfo: { name: "MAX// Universal Application Bridge" },
    } });
    const listed = await callMcp({ jsonrpc: "2.0", id: 2, method: "tools/list" });
    expect(await listed.json()).toMatchObject({ result: { tools: [
      { name: "max.knowledge.search" }, { name: "max.knowledge.get" },
    ] } });
  });

  it("searches and retrieves only records owned by the authenticated identity", async () => {
    const search = await callMcp({ jsonrpc: "2.0", id: 3, method: "tools/call", params: {
      name: "max.knowledge.search", arguments: { query: "MAX bridge synthetic owner-scoped knowledge" },
    } });
    const searchBody = await search.json() as { result?: { content?: Array<{ text?: string }> } };
    expect(search.status).toBe(200);
    expect(searchBody.result?.content?.[0]?.text).toContain("bridge-owner-record");
    expect(searchBody.result?.content?.[0]?.text).not.toContain("bridge-other-record");

    const foreign = await callMcp({ jsonrpc: "2.0", id: 4, method: "tools/call", params: {
      name: "max.knowledge.get", arguments: { id: "bridge-other-record" },
    } });
    expect(await foreign.json()).toMatchObject({ result: { isError: true } });
  });

  it("rejects unsupported writes and malformed tool arguments", async () => {
    const unknown = await callMcp({ jsonrpc: "2.0", id: 5, method: "resources/write" });
    expect(await unknown.json()).toMatchObject({ error: { code: -32601 } });
    const invalid = await callMcp({ jsonrpc: "2.0", id: 6, method: "tools/call", params: {
      name: "max.knowledge.search", arguments: { query: "" },
    } });
    expect(await invalid.json()).toMatchObject({ error: { code: -32602 } });
  });
});
