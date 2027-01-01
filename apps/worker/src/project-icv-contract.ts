import { FREE_TIER_BUDGET } from "./bemax/providers/workers-ai-budget.js";
import type { Env } from "./types.js";

const encoder = new TextEncoder();

async function digestHex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(value));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function base64url(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function fromBase64url(value: string): Uint8Array {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(normalized + "=".repeat((4 - normalized.length % 4) % 4));
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}
function bufferSource(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy.buffer;
}

async function keyFor(secret: string, usage: KeyUsage[]): Promise<CryptoKey> {
  if (secret.length < 32) throw new Error("Project ICV signing secret is not configured");
  return crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, usage);
}
async function canonical(timestamp: string, idempotencyKey: string, body: string): Promise<Uint8Array> {
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(body)));
  const hex = [...digest].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  return encoder.encode(["MAX//PROJECT-ICV", "POST", "/execute", timestamp, idempotencyKey, hex].join("\n"));
}

export async function signProjectIcvRequest(secret: string, timestamp: string, idempotencyKey: string, body: string): Promise<string> {
  const key = await keyFor(secret, ["sign"]);
  return base64url(new Uint8Array(await crypto.subtle.sign("HMAC", key, bufferSource(await canonical(timestamp, idempotencyKey, body)))));
}

export async function verifyProjectIcvRequest(request: Request, body: string, secret: string): Promise<boolean> {
  try {
    if (request.method !== "POST" || new URL(request.url).pathname !== "/execute") return false;
    const timestamp = request.headers.get("X-MAX-ICV-Timestamp") ?? "";
    const signature = request.headers.get("X-MAX-ICV-Signature") ?? "";
    const idempotencyKey = request.headers.get("Idempotency-Key") ?? "";
    const numericTimestamp = Number(timestamp);
    if (!/^\d{13}$/.test(timestamp) || !Number.isSafeInteger(numericTimestamp) ||
        Math.abs(Date.now() - numericTimestamp) > 30_000 ||
        !/^[A-Za-z0-9_-]{1,120}$/.test(idempotencyKey) ||
        !/^[A-Za-z0-9_-]{43}$/.test(signature)) return false;
    const key = await keyFor(secret, ["verify"]);
    return await crypto.subtle.verify("HMAC", key, bufferSource(fromBase64url(signature)), bufferSource(await canonical(timestamp, idempotencyKey, body)));
  } catch {
    return false;
  }
}

/** Stable operation identity; lease renewal must not turn a replay into a new billable call. */
export async function projectIcvOperationHash(env: Env, body: unknown, template: string | null): Promise<string> {
  const providerId = env.PROJECT_ICV_PROVIDER_ID ?? "workers-ai";
  const model = env.PROJECT_ICV_MODEL ?? env.BEEMAX_REASONING_MODEL ?? FREE_TIER_BUDGET.defaultModel;
  return digestHex(JSON.stringify({ body, providerId, model, ...(template ? { template } : {}) }));
}
