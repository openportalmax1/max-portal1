import { readFileSync } from "node:fs";
import { Miniflare } from "miniflare";
import { describe, expect, it } from "vitest";
import { handleProjectICV } from "../../apps/worker/src/project-icv-gateway";
import { signProjectIcvRequest } from "../../apps/worker/src/project-icv-contract";
import type { Env } from "../../apps/worker/src/types";

describe("isolated Project ICV executor", () => {
  it("executes, journals and replays using only its own D1 schema", async () => {
    const mf = new Miniflare({
      modules: true,
      script: "export default { fetch() { return new Response('ok') } }",
      compatibilityDate: "2026-10-26",
      d1Databases: { DB: "project-icv-isolated-test" },
    });
    try {
      const db = await mf.getD1Database("DB");
      await db.exec(readFileSync("apps/project-icv/d1/migrations/0001_project_icv_operations.sql", "utf8"));
      await db.exec(readFileSync("apps/project-icv/d1/migrations/0002_workers_ai_accounting.sql", "utf8"));
      const secret = "isolated-project-icv-test-secret-at-least-32-bytes";
      const env = {
        DB: db,
        PROJECT_ICV_EXECUTOR_ENABLED: "true",
        PROJECT_ICV_EXECUTOR_SECRET: secret,
        PROJECT_ICV_PROVIDER_ID: "workers-ai",
        PROJECT_ICV_MODEL: "@cf/meta/llama-3.1-8b-instruct-fp8-fast",
        BEEMAX_REASONING_MODEL: "@cf/meta/llama-3.1-8b-instruct-fp8-fast",
        BEEMAX_MAX_BILLED_USD: "0.00",
        BEEMAX_DAILY_FREE_NEURON_LIMIT: "9000",
      } as unknown as Env;
      const context = {
        waitUntil: (_promise: Promise<unknown>) => undefined,
        passThroughOnException: () => undefined,
      } as unknown as ExecutionContext;
      const infer = async () => ({ providerId: "workers-ai", output: { text: "Isolated draft for Governor review" } });
      const body = {
        projectId: "project-1", stepId: "step-1", workflowId: "workflow-1", assignmentId: "assignment-1",
        actorId: "governor", icvId: "analysis-icv", capability: "analysis", stepKey: "analysis",
        task: "Analyze the reviewed input", leaseExpiresAt: new Date(Date.now() + 60000).toISOString(),
        maxLayer: null, reviewedInputs: [],
      };
      const signedRequest = async (value: typeof body) => {
        const raw = JSON.stringify(value), timestamp = String(Date.now());
        const signature = await signProjectIcvRequest(secret, timestamp, value.stepId, raw);
        return new Request("https://project-icv.internal/execute", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Idempotency-Key": value.stepId,
            "X-MAX-ICV-Timestamp": timestamp,
            "X-MAX-ICV-Signature": signature,
          },
          body: raw,
        });
      };

      const first = await handleProjectICV(await signedRequest(body), env, context, infer);
      expect(first.status).toBe(200);
      expect(await first.json()).toMatchObject({ projectId: "project-1", stepId: "step-1", payload: { requiresReview: true } });

      const renewed = { ...body, leaseExpiresAt: new Date(Date.now() + 90000).toISOString() };
      const replay = await handleProjectICV(await signedRequest(renewed), env, context, infer);
      expect(replay.status).toBe(200);
      expect(await replay.json()).toMatchObject({ stepId: "step-1", summary: "analysis-icv generated a draft for review." });

      const signed = await signedRequest(renewed);
      const tampered = new Request(signed.url, {
        method: "POST",
        headers: signed.headers,
        body: JSON.stringify({ ...renewed, task: "Altered after signing" }),
      });
      expect((await handleProjectICV(tampered, env, context, infer)).status).toBe(401);

      expect(await db.prepare("SELECT status,model FROM project_icv_operations WHERE step_id='step-1'").first())
        .toMatchObject({ status: "completed", model: "@cf/meta/llama-3.1-8b-instruct-fp8-fast" });
      const tablesResult = await db.prepare("SELECT name FROM sqlite_schema WHERE type='table'").all();
      const tables = new Set(tablesResult.results.map((row) => row.name));
      for (const forbidden of ["staff_sessions", "workflows", "icv_registry", "capability_registry", "orchestration_projects", "orchestration_steps"])
        expect(tables.has(forbidden), forbidden).toBe(false);
    } finally {
      await mf.dispose();
    }
  });
});
