import type { ExternalSourceBatchInput } from "./external-source-repository.js";

export interface GeminiTakeoutOptions {
  /** Supplied by a trusted MAX caller; never read from Takeout contents. */
  ownerId: string;
  sourceFilename: string;
  contentDigest: string;
  importedAt?: string;
  maxActivities?: number;
  maxTextCharsPerMessage?: number;
}
type Obj = Record<string, unknown>;
const asObj = (value: unknown): Obj | null =>
  value !== null && typeof value === "object" && !Array.isArray(value) ? value as Obj : null;
function htmlText(html: string): { text: string; kinds: string[] } {
  if (html.length > 250_000) throw new Error("Gemini activity response exceeds the HTML limit");
  const kinds = ["html_response", "text"];
  if (/<(?:img|audio|video|source)\b/i.test(html)) kinds.push("opaque_media");
  const text = html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<br\s*\/?\s*>|<\/(?:p|div|li|h[1-6])\s*>/gi, "\n")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">").replace(/&quot;/gi, '"').replace(/&#39;/gi, "'")
    .replace(/&#(\d+);/g, (_m, n: string) => String.fromCodePoint(Math.min(0x10ffff, Number(n))))
    .replace(/&#x([0-9a-f]+);/gi, (_m, n: string) => String.fromCodePoint(Math.min(0x10ffff, parseInt(n, 16))))
    .replace(/[ \t]+/g, " ").replace(/\n\s*\n+/g, "\n").trim();
  return { text, kinds };
}
function promptText(title: string): string {
  const match = title.match(/^\\s*(?:Prompted|Asked Gemini|Asked)\\s*[:\\-]?\\s*(.*)$/i);
  if (!match?.[1]) return "";
  return match[1].trim().replace(/^["']|["']$/g, "");
}
function parseTime(value: unknown): string | null {
  if (typeof value !== "string" && typeof value !== "number") return null;
  const time = typeof value === "number" ? value : Date.parse(value);
  if (!Number.isFinite(time)) return null;
  const date = new Date(time);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}
function conversationId(item: Obj, fallback: string): string {
  for (const key of ["conversationId", "conversation_id", "chatId"]) {
    if (typeof item[key] === "string" && item[key].trim()) return item[key].trim().slice(0, 500);
  }
  const candidate = typeof item.detailsUrl === "string" ? item.detailsUrl : typeof item.url === "string" ? item.url : "";
  try {
    const url = new URL(candidate);
    const match = url.hostname === "gemini.google.com" ? url.pathname.match(/^\/app\/([^/]+)/) : null;
    if (match?.[1]) return match[1].slice(0, 500);
  } catch { /* No URL dereference; missing identifiers get a deterministic per-activity lane. */ }
  return fallback;
}
async function digest(value: string): Promise<string> {
  const bytes = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

/**
 * Normalizes Google Takeout My Activity -> Gemini Apps. Takeout is an activity
 * log, not a guaranteed conversation archive: when a stable Gemini /app/<id>
 * link exists it groups turns by that ID; otherwise each activity is isolated
 * rather than guessing a conversation from timestamp proximity.
 */
export async function parseGeminiTakeoutJson(json: string, options: GeminiTakeoutOptions): Promise<ExternalSourceBatchInput> {
  if (!options.ownerId?.trim()) throw new Error("Authenticated MAX owner identity is required");
  if (!/^[a-f0-9]{64}$/.test(options.contentDigest)) throw new Error("Invalid Gemini archive digest");
  if (typeof json !== "string" || json.length > 25_000_000) throw new Error("Gemini Takeout file exceeds the size limit");
  const root: unknown = JSON.parse(json);
  const obj = asObj(root);
  const records = Array.isArray(root) ? root : Array.isArray(obj?.activities) ? obj.activities : Array.isArray(obj?.items) ? obj.items : null;
  if (!records) throw new Error("Unsupported Gemini Takeout JSON: activity array not found");
  const maxActivities = options.maxActivities ?? 100_000;
  if (!Number.isSafeInteger(maxActivities) || maxActivities < 1 || maxActivities > 100_000 || records.length > maxActivities) throw new Error("Gemini Takeout exceeds the activity limit");
  const messages: ExternalSourceBatchInput["messages"] = [];
  const conversations = new Set<string>();
  const maxText = options.maxTextCharsPerMessage ?? 100_000;
  if (!Number.isSafeInteger(maxText) || maxText < 1 || maxText > 100_000) throw new Error("Invalid Gemini message text limit");
  let skipped = 0, totalText = 0;
  for (let i = 0; i < records.length; i++) {
    const item = asObj(records[i]);
    if (!item) { skipped++; continue; }
    const title = typeof item.title === "string" ? item.title : "";
    const prompt = promptText(title);
    const safeHtml = Array.isArray(item.safeHtmlItem) ? item.safeHtmlItem : [];
    const responseHtml = safeHtml.map((entry) => asObj(entry)?.html).filter((v): v is string => typeof v === "string").join("\n");
    const response = responseHtml ? htmlText(responseHtml) : { text: "", kinds: [] as string[] };
    if (!prompt && !response.text) { skipped++; continue; }
    if (prompt.length > maxText || response.text.length > maxText) throw new Error("Gemini activity message exceeds the text limit");
    totalText += prompt.length + response.text.length;
    if (totalText > 50_000_000) throw new Error("Gemini Takeout exceeds the total text limit");
    const activityId = (typeof item.activityId === "string" && item.activityId) ||
      (typeof item.id === "string" && item.id) || "activity-" + i;
    const conversation = conversationId(item, "gemini-activity-" + activityId);
    const createdAt = parseTime(item.time ?? item.timestamp ?? item.createdAt);
    const titleText = prompt.slice(0, 120) || "Gemini activity " + (i + 1);
    conversations.add(conversation);
    const userId = activityId + ":user";
    if (prompt) messages.push({
      sourceConversationId: conversation, conversationTitle: titleText, sourceMessageId: userId,
      role: "user", authorName: null, createdAt, text: prompt, partKinds: ["text"],
      branchParentId: null, recipient: "gemini", contentDigest: await digest(prompt),
    });
    if (response.text) messages.push({
      sourceConversationId: conversation, conversationTitle: titleText, sourceMessageId: activityId + ":assistant",
      role: "assistant", authorName: "Gemini", createdAt, text: response.text, partKinds: response.kinds,
      branchParentId: prompt ? userId : null, recipient: null, contentDigest: await digest(response.text),
    });
  }
  if (messages.length === 0) throw new Error("Gemini Takeout contains no usable Gemini Apps activity");
  return {
    ownerId: options.ownerId, provider: "google_gemini", sourceFilename: options.sourceFilename,
    parserVersion: "gemini-takeout-myactivity-v1", contentDigest: options.contentDigest,
    importedAt: options.importedAt, conversationCount: conversations.size, messageCount: messages.length,
    skippedCount: skipped, messages,
  };
}
