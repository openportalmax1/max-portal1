import type { ExternalSourceBatchInput } from "./external-source-repository.js";

export interface CopilotCsvOptions {
  /** Supplied by a trusted MAX caller; never read from CSV contents. */
  ownerId: string;
  sourceFilename: string;
  contentDigest: string;
  importedAt?: string;
  maxRows?: number;
  maxTextCharsPerMessage?: number;
}

function parseCsv(input: string, maxRows: number): string[][] {
  if (typeof input !== "string" || input.length > 25_000_000) throw new Error("Copilot export exceeds the size limit");
  if (!Number.isSafeInteger(maxRows) || maxRows < 1 || maxRows > 100_000) throw new Error("Invalid Copilot row limit");
  const rows: string[][] = [];
  let row: string[] = [], field = "", quoted = false;
  for (let i = input.charCodeAt(0) === 0xfeff ? 1 : 0; i < input.length; i++) {
    const ch = input[i]!;
    if (quoted) {
      if (ch === '"' && input[i + 1] === '"') { field += '"'; i++; }
      else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"' && field.length === 0) quoted = true;
    else if (ch === ",") { row.push(field); field = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && input[i + 1] === "\n") i++;
      row.push(field); field = "";
      if (row.some((cell) => cell.length > 0)) rows.push(row);
      row = [];
      if (rows.length > maxRows + 1) throw new Error("Copilot export exceeds the row limit");
    } else field += ch;
    if (field.length > 250_000) throw new Error("Copilot CSV field exceeds the safe limit");
  }
  if (quoted) throw new Error("Malformed Copilot CSV: unterminated quoted field");
  row.push(field);
  if (row.some((cell) => cell.length > 0)) rows.push(row);
  if (rows.length < 2) throw new Error("Unsupported Copilot CSV: no activity rows");
  if (rows.length > maxRows + 1) throw new Error("Copilot export exceeds the row limit");
  return rows;
}

const normalizeHeader = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, "");
function findColumn(headers: string[], aliases: string[]): number {
  const normalized = headers.map(normalizeHeader);
  return normalized.findIndex((header) => aliases.includes(header));
}
function parseTime(value: string | undefined): string | null {
  if (!value?.trim()) return null;
  const time = Date.parse(value);
  return Number.isFinite(time) ? new Date(time).toISOString() : null;
}
async function digest(value: string): Promise<string> {
  const bytes = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

/**
 * Normalizes the owner-downloaded Microsoft privacy-dashboard CSV.
 * Microsoft documents CSV export but not a stable public column schema; this
 * parser therefore requires recognizable prompt/response headers and fails
 * closed on unknown variants rather than guessing at column meanings.
 */
export async function parseCopilotActivityCsv(csv: string, options: CopilotCsvOptions): Promise<ExternalSourceBatchInput> {
  if (!options.ownerId?.trim()) throw new Error("Authenticated MAX owner identity is required");
  if (!/^[a-f0-9]{64}$/.test(options.contentDigest)) throw new Error("Invalid Copilot archive digest");
  const rows = parseCsv(csv, options.maxRows ?? 100_000);
  const headers = rows[0]!;
  const promptCol = findColumn(headers, ["prompt", "userprompt", "prompttext", "userinput", "query", "userquery"]);
  const responseCol = findColumn(headers, ["response", "assistantresponse", "copilotresponse", "answer", "responsetext"]);
  if (promptCol < 0 || responseCol < 0) {
    throw new Error("Unsupported Copilot CSV schema: recognizable prompt and response columns are required");
  }
  const conversationCol = findColumn(headers, ["conversationid", "chatid", "sessionid", "threadid", "conversation"]);
  const messageCol = findColumn(headers, ["messageid", "activityid", "recordid", "id"]);
  const timeCol = findColumn(headers, ["timestamp", "createdat", "activitytime", "time", "date"]);
  const titleCol = findColumn(headers, ["title", "conversationtitle", "chattitle"]);
  const maxText = options.maxTextCharsPerMessage ?? 100_000;
  if (!Number.isSafeInteger(maxText) || maxText < 1 || maxText > 100_000) throw new Error("Invalid Copilot message text limit");
  const messages: ExternalSourceBatchInput["messages"] = [];
  const conversations = new Set<string>();
  let skipped = 0, totalText = 0;
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i]!;
    const prompt = (row[promptCol] ?? "").trim();
    const response = (row[responseCol] ?? "").trim();
    if (!prompt && !response) { skipped++; continue; }
    if (prompt.length > maxText || response.length > maxText) throw new Error("Copilot message exceeds the text limit");
    totalText += prompt.length + response.length;
    if (totalText > 50_000_000) throw new Error("Copilot export exceeds the total text limit");
    const rowId = (messageCol >= 0 ? row[messageCol] : "")?.trim() || "row-" + i;
    const conversationId = (conversationCol >= 0 ? row[conversationCol] : "")?.trim() || "copilot-activity-" + rowId;
    const createdAt = parseTime(timeCol >= 0 ? row[timeCol] : undefined);
    const title = (titleCol >= 0 ? row[titleCol] : "")?.trim().slice(0, 300) || prompt.slice(0, 120) || "Copilot activity " + i;
    conversations.add(conversationId);
    const userId = rowId + ":user";
    if (prompt) messages.push({
      sourceConversationId: conversationId, conversationTitle: title, sourceMessageId: userId,
      role: "user", authorName: null, createdAt, text: prompt, partKinds: ["text"],
      branchParentId: null, recipient: "copilot", contentDigest: await digest(prompt),
    });
    if (response) messages.push({
      sourceConversationId: conversationId, conversationTitle: title, sourceMessageId: rowId + ":assistant",
      role: "assistant", authorName: "Copilot", createdAt, text: response, partKinds: ["text"],
      branchParentId: prompt ? userId : null, recipient: null, contentDigest: await digest(response),
    });
  }
  if (messages.length === 0) throw new Error("Copilot CSV contains no usable prompt/response records");
  return {
    ownerId: options.ownerId, provider: "microsoft_copilot", sourceFilename: options.sourceFilename,
    parserVersion: "copilot-activity-csv-v1", contentDigest: options.contentDigest,
    importedAt: options.importedAt, conversationCount: conversations.size, messageCount: messages.length,
    skippedCount: skipped, messages,
  };
}
