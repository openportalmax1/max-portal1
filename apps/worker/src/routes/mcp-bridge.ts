import type { Env } from "../types.js";
import { staffIdentity } from "../access.js";
import { D1MemoryRepository } from "../bemax/retrieval/d1-repository.js";
import { MemoryRetrievalService } from "../bemax/retrieval/service.js";

const ENDPOINT = "/api/mcp";
const PROTOCOL_VERSION = "2025-03-26";
const SUPPORTED_PROTOCOL_VERSIONS = new Set(["2024-11-05", PROTOCOL_VERSION]);
const MAX_BODY_BYTES = 16_384;
const json = (body: unknown, status = 200) => Response.json(body, {
  status,
  headers: { "Cache-Control": "no-store", "MCP-Protocol-Version": PROTOCOL_VERSION },
});

type RpcRequest = {
  jsonrpc?: unknown;
  id?: unknown;
  method?: unknown;
  params?: unknown;
};

function rpcError(id: unknown, code: number, message: string, status = 200) {
  return json({ jsonrpc: "2.0", id: id ?? null, error: { code, message } }, status);
}

const tools = [
  {
    name: "max.knowledge.search",
    description: "Search the authenticated owner's existing BEEMAX knowledge records. Results remain owner-scoped and include source record identifiers.",
    inputSchema: {
      type: "object",
      properties: { query: { type: "string", minLength: 1, maxLength: 200 } },
      required: ["query"],
      additionalProperties: false,
    },
  },
  {
    name: "max.knowledge.get",
    description: "Retrieve one existing BEEMAX knowledge record by identifier, limited to the authenticated owner.",
    inputSchema: {
      type: "object",
      properties: { id: { type: "string", minLength: 1, maxLength: 200 } },
      required: ["id"],
      additionalProperties: false,
    },
  },
] as const;

/** Stateless, read-only MCP Streamable HTTP surface over existing owner-scoped BEEMAX knowledge. */
export async function mcpBridgeApi(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url);
  if (url.pathname !== ENDPOINT) return null;
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
  if (!request.headers.get("Content-Type")?.toLowerCase().includes("application/json")) return json({ error: "Content-Type must be application/json" }, 415);
  const identity = await staffIdentity(request, env);
  if (!identity) return rpcError(null, -32001, "Authentication required", 401);

  const declaredLength = Number(request.headers.get("Content-Length") ?? 0);
  if (declaredLength > MAX_BODY_BYTES) return rpcError(null, -32600, "Request body too large", 413);
  let raw: string;
  try {
    raw = await request.text();
  } catch {
    return rpcError(null, -32700, "Invalid JSON");
  }
  if (new TextEncoder().encode(raw).byteLength > MAX_BODY_BYTES) return rpcError(null, -32600, "Request body too large", 413);

  let rpc: RpcRequest;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return rpcError(null, -32600, "Invalid request");
    rpc = parsed as RpcRequest;
  } catch {
    return rpcError(null, -32700, "Parse error");
  }
  if (rpc.jsonrpc !== "2.0" || typeof rpc.method !== "string" || (rpc.id !== undefined && !(typeof rpc.id === "string" || typeof rpc.id === "number"))) {
    return rpcError(rpc.id, -32600, "Invalid JSON-RPC request");
  }

  // MCP notifications do not carry an id and must not produce a JSON-RPC response.
  if (rpc.method === "notifications/initialized" && rpc.id === undefined) return new Response(null, { status: 202, headers: { "Cache-Control": "no-store" } });
  if (rpc.id === undefined) return new Response(null, { status: 202, headers: { "Cache-Control": "no-store" } });

  if (rpc.method === "initialize") {
    const params = rpc.params && typeof rpc.params === "object" ? rpc.params as Record<string, unknown> : {};
    const requested = params.protocolVersion;
    const protocolVersion = typeof requested === "string" && SUPPORTED_PROTOCOL_VERSIONS.has(requested) ? requested : PROTOCOL_VERSION;
    return json({ jsonrpc: "2.0", id: rpc.id, result: {
      protocolVersion,
      capabilities: { tools: { listChanged: false } },
      serverInfo: { name: "MAX// Universal Application Bridge", version: "0.1.0" },
      instructions: "Read-only access to the authenticated owner's existing BEEMAX knowledge. Provider account linking and MAX Library ingestion are not yet enabled.",
    } });
  }
  if (rpc.method === "ping") return json({ jsonrpc: "2.0", id: rpc.id, result: {} });
  if (rpc.method === "tools/list") return json({ jsonrpc: "2.0", id: rpc.id, result: { tools } });
  if (rpc.method !== "tools/call") return rpcError(rpc.id, -32601, "Method not found");

  const params = rpc.params && typeof rpc.params === "object" ? rpc.params as Record<string, unknown> : {};
  if (typeof params.name !== "string" || !params.arguments || typeof params.arguments !== "object" || Array.isArray(params.arguments))
    return rpcError(rpc.id, -32602, "Invalid tool arguments");
  const args = params.arguments as Record<string, unknown>;

  try {
    if (params.name === "max.knowledge.search") {
      if (typeof args.query !== "string" || !args.query.trim() || args.query.length > 200)
        return rpcError(rpc.id, -32602, "query must contain 1–200 characters");
      const results = await new MemoryRetrievalService(new D1MemoryRepository(env.DB)).retrieve(args.query.trim(), identity.id, 12);
      const payload = results.map((item) => ({
        id: item.id, label: item.label, content: item.content, type: item.type,
        confidence: typeof item.metadata?.confidence === "number" ? item.metadata.confidence : 0.5,
      }));
      return json({ jsonrpc: "2.0", id: rpc.id, result: { content: [{ type: "text", text: JSON.stringify(payload) }], isError: false } });
    }
    if (params.name === "max.knowledge.get") {
      if (typeof args.id !== "string" || !/^[A-Za-z0-9_-]{1,200}$/.test(args.id))
        return rpcError(rpc.id, -32602, "id must be a valid record identifier");
      const record = await new D1MemoryRepository(env.DB).getById(args.id, identity.id);
      if (!record) return json({ jsonrpc: "2.0", id: rpc.id, result: { content: [{ type: "text", text: "Knowledge record not found" }], isError: true } });
      const payload = { id: record.id, label: record.label, content: record.content, type: record.type,
        confidence: typeof record.metadata?.confidence === "number" ? record.metadata.confidence : 0.5 };
      return json({ jsonrpc: "2.0", id: rpc.id, result: { content: [{ type: "text", text: JSON.stringify(payload) }], isError: false } });
    }
    return rpcError(rpc.id, -32602, "Tool not found");
  } catch {
    return rpcError(rpc.id, -32603, "Knowledge service unavailable");
  }
}
