import type { ExternalSourceBatchInput } from "./external-source-repository.js";

export interface CopilotGraphExportOptions {
  /** MAX owner from validated server-side principal, never from the Graph payload. */
  ownerId: string;
  /** Entra user ID resolved by trusted tenant identity binding, not caller input. */
  expectedUserId: string;
  expectedTenantId: string;
  sourceFilename: string;
  contentDigest: string;
  importedAt?: string;
  maxInteractions?: number;
  maxTextCharsPerMessage?: number;
}
type GraphObj = Record<string, unknown>;
const graphObj = (value: unknown): GraphObj | null =>
  value !== null && typeof value === "object" && !Array.isArray(value) ? value as GraphObj : null;
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function graphHtmlText(html: string): { text: string; kinds: string[] } {
  if (html.length > 500_000) throw new Error("Copilot Graph response exceeds the HTML limit");
  const kinds = ["text"];
  if (/<(?:img|audio|video|source)\b/i.test(html)) kinds.push("opaque_media");
  const text = html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<attachment\b[^>]*>[\s\S]*?<\/attachment>/gi, " ")
    .replace(/<br\s*\/?\s*>|<\/(?:p|div|li|h[1-6])\s*>/gi, "\n")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">").replace(/&quot;/gi, '"').replace(/&#39;/gi, "'")
    .replace(/&#(\d+);/g, (_m, n: string) => String.fromCodePoint(Math.min(0x10ffff, Number(n))))
    .replace(/&#x([0-9a-f]+);/gi, (_m, n: string) => String.fromCodePoint(Math.min(0x10ffff, parseInt(n, 16))))
    .replace(/[ \t]+/g, " ").replace(/\n\s*\n+/g, "\n").trim();
  return { text, kinds };
}

function adaptiveCardText(raw: unknown): string[] {
  if (typeof raw !== "string" || raw.length > 500_000) return [];
  let root: unknown;
  try { root = JSON.parse(raw); } catch { return []; }
  const output: string[] = [];
  const visit = (value: unknown, depth: number) => {
    if (depth > 12 || output.length > 200) return;
    if (Array.isArray(value)) { for (const item of value) visit(item, depth + 1); return; }
    const obj = graphObj(value);
    if (!obj) return;
    if (obj.type === "TextBlock" && typeof obj.text === "string") output.push(obj.text.slice(0, 20_000));
    for (const [key, child] of Object.entries(obj)) {
      if (key === "text" || key === "url" || key === "data") continue;
      if (typeof child === "object" && child !== null) visit(child, depth + 1);
    }
  };
  visit(root, 0);
  return output;
}

async function graphDigest(value: string): Promise<string> {
  const bytes = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

/**
 * Parses the Microsoft Graph Copilot Activity Export API response.
 * The API requires tenant-wide application permission AiEnterpriseInteraction.Read.All
 * and a licensed M365 Copilot tenant; this parser does not acquire tokens or call Graph.
 */
export async function parseCopilotGraphInteractionsJson(json: string, options: CopilotGraphExportOptions): Promise<ExternalSourceBatchInput> {
  if (!options.ownerId?.trim()) throw new Error("Authenticated MAX owner identity is required");
  if (!uuid.test(options.expectedUserId) || !uuid.test(options.expectedTenantId)) throw new Error("Trusted Entra user and tenant IDs are required");
  if (!/^[a-f0-9]{64}$/.test(options.contentDigest)) throw new Error("Invalid Copilot Graph archive digest");
  if (typeof json !== "string" || json.length > 50_000_000) throw new Error("Copilot Graph export exceeds the size limit");
  const root: unknown = JSON.parse(json);
  const rootObj = graphObj(root);
  const interactions = Array.isArray(root) ? root : Array.isArray(rootObj?.value) ? rootObj.value : null;
  const max = options.maxInteractions ?? 100_000;
  if (!interactions || !Number.isSafeInteger(max) || max < 1 || max > 100_000 || interactions.length > max) {
    throw new Error("Unsupported or oversized Copilot Graph interaction export");
  }
  const maxText = options.maxTextCharsPerMessage ?? 100_000;
  if (!Number.isSafeInteger(maxText) || maxText < 1 || maxText > 100_000) throw new Error("Invalid Copilot Graph message text limit");
  const normalized: Array<{ item: GraphObj; id: string; sessionId: string; requestId: string; kind: "userPrompt" | "aiResponse"; time: string | null; text: string; partKinds: string[]; authorName: string | null; title: string }> = [];
  const ids = new Set<string>();
  let skipped = 0, totalText = 0;
  for (const raw of interactions) {
    const item = graphObj(raw);
    if (!item) { skipped++; continue; }
    const kind = item.interactionType;
    if (kind !== "userPrompt" && kind !== "aiResponse") { skipped++; continue; }
    const id = typeof item.id === "string" ? item.id : "";
    const requestId = typeof item.requestId === "string" ? item.requestId : "";
    const sessionId = typeof item.sessionId === "string" ? item.sessionId : "";
    if (!id || !requestId || !sessionId || id.length > 500 || requestId.length > 500 || sessionId.length > 500) {
      throw new Error("Copilot Graph interaction is missing a stable ID, request ID, or session ID");
    }
    if (ids.has(id)) throw new Error("Duplicate Copilot Graph interaction ID");
    ids.add(id);
    const from = graphObj(item.from);
    const user = graphObj(from?.user);
    if (kind === "userPrompt") {
      if (user?.id !== options.expectedUserId || user?.tenantId !== options.expectedTenantId) {
        throw new Error("Copilot Graph export contains a prompt outside the authorized Entra user and tenant");
      }
    }
    const body = graphObj(item.body);
    const bodyContent = typeof body?.content === "string" ? body.content : "";
    const contentType = typeof body?.contentType === "string" ? body.contentType.toLowerCase() : "text";
    const parsedBody = contentType === "html" ? graphHtmlText(bodyContent) : { text: bodyContent.replace(/&lt;attachment[^&]*&gt;.*?&lt;\\/attachment&gt;/gi, " ").trim(), kinds: ["text"] };
    const extra: string[] = [];
    const kinds = [...parsedBody.kinds];
    const attachments = Array.isArray(item.attachments) ? item.attachments.slice(0, 100) : [];
    for (const rawAttachment of attachments) {
      const attachment = graphObj(rawAttachment);
      if (!attachment) continue;
      if (typeof attachment.content === "string" && attachment.contentType === "application/vnd.microsoft.card.adaptive") {
        extra.push(...adaptiveCardText(attachment.content));
        kinds.push("adaptive_card");
      } else {
        kinds.push("attachment_reference");
      }
      if (typeof attachment.name === "string" && attachment.name.trim()) extra.push("[Attachment: " + attachment.name.trim().slice(0, 200) + "]");
    }
    const contexts = Array.isArray(item.contexts) ? item.contexts.slice(0, 100) : [];
    for (const rawContext of contexts) {
      const context = graphObj(rawContext);
      if (typeof context?.displayName === "string" && context.displayName.trim()) {
        extra.push("[Context: " + context.displayName.trim().slice(0, 200) + "]");
        kinds.push("context_reference");
      }
    }
    const links = Array.isArray(item.links) ? item.links.slice(0, 100) : [];
    for (const rawLink of links) {
      const link = graphObj(rawLink);
      if (typeof link?.displayName === "string" && link.displayName.trim()) {
        extra.push("[Link: " + link.displayName.trim().slice(0, 200) + "]");
        kinds.push("link_reference");
      }
    }
    const text = [parsedBody.text, ...extra].filter(Boolean).join("\n").trim();
    if (!text) { skipped++; continue; }
    if (text.length > maxText) throw new Error("Copilot Graph message exceeds the text limit");
    totalText += text.length;
    if (totalText > 50_000_000) throw new Error("Copilot Graph export exceeds the total text limit");
    const app = graphObj(from?.application);
    const authorName = kind === "userPrompt"
      ? (typeof user?.displayName === "string" ? user.displayName : "User")
      : (typeof app?.displayName === "string" ? app.displayName : "Copilot");
    const appClass = typeof item.appClass === "string" ? item.appClass : "Microsoft 365 Copilot";
    const created = typeof item.createdDateTime === "string" && Number.isFinite(Date.parse(item.createdDateTime))
      ? new Date(item.createdDateTime).toISOString() : null;
    normalized.push({ item, id, sessionId, requestId, kind, time: created, text, partKinds: [...new Set(kinds)], authorName, title: appClass });
  }
  normalized.sort((a, b) => (a.time ?? "").localeCompare(b.time ?? ""));
  const prompts = new Map<string, string>();
  for (const record of normalized) {
    if (record.kind !== "userPrompt") continue;
    const key = record.sessionId + "|" + record.requestId;
    if (prompts.has(key)) throw new Error("Ambiguous duplicate Copilot Graph prompt request ID");
    prompts.set(key, record.id);
  }
  const messages: ExternalSourceBatchInput["messages"] = [];
  const conversations = new Set<string>();
  for (const record of normalized) {
    const parent = record.kind === "aiResponse" ? prompts.get(record.sessionId + "|" + record.requestId) : null;
    if (record.kind === "aiResponse" && !parent) throw new Error("Copilot Graph response has no matching authorized user prompt");
    conversations.add(record.sessionId);
    messages.push({
      sourceConversationId: record.sessionId,
      conversationTitle: record.title,
      sourceMessageId: record.id,
      role: record.kind === "userPrompt" ? "user" : "assistant",
      authorName: record.authorName,
      createdAt: record.time,
      text: record.text,
      partKinds: record.partKinds,
      branchParentId: parent ?? null,
      recipient: record.kind === "userPrompt" ? "copilot" : null,
      contentDigest: await graphDigest(record.text),
    });
  }
  if (messages.length === 0) throw new Error("Copilot Graph export contains no authorized interactions");
  return {
    ownerId: options.ownerId, provider: "microsoft_copilot", sourceFilename: options.sourceFilename,
    parserVersion: "m365-copilot-graph-v1", contentDigest: options.contentDigest,
    importedAt: options.importedAt, conversationCount: conversations.size, messageCount: messages.length,
    skippedCount: skipped, messages,
  };
}
