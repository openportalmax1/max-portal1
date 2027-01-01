import { describe, expect, it } from "vitest";
import { FiveIcvMesh } from "../src/icvs/mesh/orchestrator";
import { calculateBeq } from "../src/icvs/mesh/beq";
import { CiebMeshMemory } from "../src/icvs/mesh/memory";
import { createRuntimeBackedFiveIcvHandlers, registerFiveIcvIdentities } from "../src/icvs/mesh/runtime-adapter";
import { ICVLifecycle } from "../src/icvs/runtime/lifecycle";
import { ICVExecutionService } from "../src/icvs/runtime/execution";
import { ICVRegistry } from "../src/icvs/runtime/registry";
import type { CiebContribution, CiebMission, FiveIcvHandlers } from "../src/icvs/mesh/types";

const mission: CiebMission = {
  id: "MAX-CHESS-CIEB-001", taskId: "CH-R1-ARCH", title: "MAX-CHESS R1 qualification",
  objective: "Produce source-backed architecture, commercial and release-risk assessment.",
  sourceRevision: "84cfe903daf8fc238dc077580c93f3f229bd2aa9",
  sourceContext: ["Frozen source revision; cite paths."],
};
const usage = { inputTokens: 10, outputTokens: 20, computeUnits: 5, toolCalls: 1 };
const contribution = (lane: CiebContribution["lane"]): CiebContribution => ({
  lane, summary: lane + " findings",
  evidence: [{ claim: lane + " source finding", sourceRef: "repo://" + lane + "/source", confidence: 0.9 }],
  assumptions: [], unresolved: [], usage,
});
const handlers = (): FiveIcvHandlers => ({
  architect: { execute: async () => contribution("architect") },
  researcher: { execute: async () => contribution("researcher") },
  market: { execute: async () => contribution("market") },
  risk: { execute: async () => contribution("risk") },
  synthesiser: { execute: async ({ contributions }) => {
    const items = contributions ?? [];
    return {
      lane: "synthesiser", summary: "Integrated assessment",
      integratedFindings: items.map((item) => item.summary),
      acceptedEvidence: items.flatMap((item) => item.evidence), conflicts: [], unresolved: [], usage,
    };
  } },
});

describe("CIEB five-ICV coordinator", () => {
  it("runs four distinct analytical lanes and requires synthesis", async () => {
    const result = await new FiveIcvMesh().run("run-1", mission, { computeUnits: 100, timeMs: 5000 }, handlers());
    expect(result.status).toBe("completed");
    expect(result.contributions.map((item) => item.lane)).toEqual(["architect", "researcher", "market", "risk"]);
    expect(result.synthesis?.acceptedEvidence).toHaveLength(4);
    expect(result.handoffs).toBe(5);
    expect(result.usage.computeUnits).toBe(25);
    expect(result.usage.messages).toBe(10);
    expect(result.usage.memoryReads).toBe(4);
    expect(result.usage.memoryWrites).toBe(5);
    expect(result.memory).toHaveLength(5);
    expect(result.handoffTrace).toHaveLength(10);
  });

  it("gives Synthesiser the four shared lane records", async () => {
    let visibleRecords = 0;
    const configured = handlers();
    configured.synthesiser = { execute: async ({ memory }) => {
      visibleRecords = memory.length;
      return { lane: "synthesiser", summary: "Synthesis", integratedFindings: [], acceptedEvidence: [], conflicts: [], unresolved: [], usage };
    } };
    await new FiveIcvMesh().run("run-memory", mission, { computeUnits: 100, timeMs: 5000 }, configured);
    expect(visibleRecords).toBe(4);
  });

  it("accumulates shared memory and handoff trace across sequential tasks in one experiment run", async () => {
    const mesh = new FiveIcvMesh();
    let researcherMemory = 0;
    let synthesisMemory = 0;
    const configured = handlers();
    configured.researcher = { execute: async ({ memory }) => { researcherMemory = memory.length; return contribution("researcher"); } };
    configured.synthesiser = { execute: async ({ memory, contributions }) => {
      synthesisMemory = memory.length;
      const items = contributions ?? [];
      return { lane: "synthesiser", summary: "Integrated assessment", integratedFindings: items.map((item) => item.summary),
        acceptedEvidence: items.flatMap((item) => item.evidence), conflicts: [], unresolved: [], usage };
    } };
    await mesh.run("arm-icv-rep-1", mission, { computeUnits: 100, timeMs: 5000 }, configured);
    const secondMission = { ...mission, taskId: "CH-R1-3D-QUALIFICATION" };
    const second = await mesh.run("arm-icv-rep-1", secondMission, { computeUnits: 100, timeMs: 5000 }, configured);
    expect(researcherMemory).toBe(4);
    expect(synthesisMemory).toBe(9);
    expect(second.memory).toHaveLength(10);
    expect(second.handoffTrace).toHaveLength(20);
    expect(second.handoffTrace.some((event) => event.taskId === mission.taskId)).toBe(true);
    expect(second.handoffTrace.some((event) => event.taskId === secondMission.taskId)).toBe(true);
  });

  it("preserves lane failure without fabricating evidence and marks missing telemetry unknown", async () => {
    const configured = handlers();
    configured.market = { execute: async () => { throw new Error("adapter unavailable"); } };
    const result = await new FiveIcvMesh().run("run-2", mission, { computeUnits: 100, timeMs: 5000 }, configured);
    expect(result.status).toBe("partial");
    expect(result.contributions.find((item) => item.lane === "market")?.evidence).toHaveLength(0);
    expect(result.usage.computeUnits).toBeNull();
    expect(result.handoffTrace.some((event) => event.from === "market" && event.phase === "analysis" && event.outcome === "failure")).toBe(true);
  });

  it("reports failed when all five lanes fail even if an error message matches a lane name", async () => {
    const configured = handlers();
    configured.architect = { execute: async () => { throw new Error("architect adapter failed"); } };
    configured.researcher = { execute: async () => { throw new Error("researcher adapter failed"); } };
    configured.market = { execute: async () => { throw new Error("market adapter failed"); } };
    configured.risk = { execute: async () => { throw new Error("risk adapter failed"); } };
    configured.synthesiser = { execute: async () => { throw new Error("architect synthesis adapter failed"); } };
    const result = await new FiveIcvMesh().run("run-all-failed", mission, { computeUnits: 100, timeMs: 5000 }, configured);
    expect(result.status).toBe("failed");
    expect(result.handoffTrace.filter((event) => event.outcome === "failure")).toHaveLength(5);
    expect(result.usage.computeUnits).toBeNull();
  });

  it("rejects malformed synthesis without returning it or counting a successful handoff", async () => {
    const configured = handlers();
    configured.synthesiser = { execute: async () => ({
      lane: "synthesiser", summary: "Malformed", integratedFindings: [], acceptedEvidence: [], conflicts: [], usage,
    } as never) };
    const result = await new FiveIcvMesh().run("bad-synthesis", mission, { computeUnits: 100, timeMs: 5000 }, configured);
    expect(result.synthesis).toBeUndefined();
    expect(result.handoffs).toBe(4);
    expect(result.status).toBe("partial");
  });

  it("rejects blank evidence claims and source references from analytical lanes", async () => {
    const configured = handlers();
    configured.architect = { execute: async () => ({
      ...contribution("architect"),
      evidence: [{ claim: "   ", sourceRef: "repo://architect/source", confidence: 0.9 }],
    }) };
    const result = await new FiveIcvMesh().run("blank-lane-evidence", mission, { computeUnits: 100, timeMs: 5000 }, configured);
    expect(result.status).toBe("partial");
    expect(result.contributions.find((item) => item.lane === "architect")?.evidence).toHaveLength(0);
    expect(result.contributions.find((item) => item.lane === "architect")?.unresolved[0]).toMatch(/Invalid contribution schema/);
  });

  it("rejects blank evidence claims and source references from synthesis", async () => {
    const configured = handlers();
    configured.synthesiser = { execute: async () => ({
      lane: "synthesiser", summary: "Synthesis", integratedFindings: [],
      acceptedEvidence: [{ claim: "Supported claim", sourceRef: "  ", confidence: 0.9 }],
      conflicts: [], unresolved: [], usage,
    }) };
    const result = await new FiveIcvMesh().run("blank-synthesis-evidence", mission, { computeUnits: 100, timeMs: 5000 }, configured);
    expect(result.synthesis).toBeUndefined();
    expect(result.handoffs).toBe(4);
    expect(result.status).toBe("partial");
  });

  it("restricts synthesiser-only memory and registers five identities without activating them", () => {
    const memory = new CiebMeshMemory();
    memory.append({ runId: "r", taskId: "t", lane: "synthesiser", visibility: "synthesiser_only", content: "restricted", sourceRefs: [], createdAt: new Date().toISOString() });
    expect(memory.readForLane("researcher", "r")).toHaveLength(0);
    expect(memory.readForLane("synthesiser", "r")).toHaveLength(1);
    expect(() => memory.append({ runId: "r", taskId: "t", lane: "risk", visibility: "synthesiser_only", content: "forged", sourceRefs: [], createdAt: new Date().toISOString() })).toThrow();
    const registry = new ICVRegistry();
    const registered = registerFiveIcvIdentities(registry);
    expect(registered).toHaveLength(5);
    expect(registered.map((item) => item.id)).toEqual([
      "max-chess-cieb-architect", "max-chess-cieb-researcher", "max-chess-cieb-market",
      "max-chess-cieb-risk", "max-chess-cieb-synthesiser",
    ]);
    expect(registered.every((item) => item.state === "registered")).toBe(true);
  });

  it("bridges identities through the existing lifecycle and trusted execution service", async () => {
    const registry = new ICVRegistry();
    const registered = registerFiveIcvIdentities(registry);
    const lifecycle = new ICVLifecycle(registry);
    const execution = new ICVExecutionService(registry, lifecycle);
    const runtimeHandlers = createRuntimeBackedFiveIcvHandlers(execution);
    const observedTaskIds: string[] = [];
    await expect(runtimeHandlers.architect.execute({ runId: "runtime-test", mission, budget: { computeUnits: 20, timeMs: 1000 }, memory: [] })).rejects.toThrow();
    for (const icv of registered) {
      lifecycle.transition(icv.id, "training");
      lifecycle.transition(icv.id, "validated");
      lifecycle.transition(icv.id, "certified");
      lifecycle.transition(icv.id, "deployed");
      execution.bind(icv.id, async (task) => {
        observedTaskIds.push(task.id);
        return {
          output: icv.id.endsWith("synthesiser")
            ? { lane: "synthesiser", summary: "Runtime synthesis", integratedFindings: [], acceptedEvidence: [], conflicts: [], unresolved: [], usage }
            : { lane: icv.id.endsWith("architect") ? "architect" : icv.id.endsWith("researcher") ? "researcher" : icv.id.endsWith("market") ? "market" : "risk", summary: "Runtime contribution", evidence: [], assumptions: [], unresolved: [], usage },
          confidence: 0.9,
        };
      });
    }
    const result = await new FiveIcvMesh().run("runtime-test", mission, { computeUnits: 100, timeMs: 5000 }, runtimeHandlers);
    expect(result.status).toBe("completed");
    expect(result.contributions.map((item) => item.lane)).toEqual(["architect", "researcher", "market", "risk"]);
    expect(result.synthesis?.lane).toBe("synthesiser");
    expect(observedTaskIds).toHaveLength(5);
    expect(new Set(observedTaskIds).size).toBe(5);
    expect(observedTaskIds.every((taskId) => taskId.startsWith("["))).toBe(true);
  });

  it("calculates normalised BEQ and rejects unknown compute or out-of-range scores", () => {
    const result = calculateBeq(
      { quality: 80, novelty: 70, robustness: 90, feasibility: 85, emergence: 60 },
      { inputTokens: 1, outputTokens: 1, computeUnits: 50, toolCalls: 1, messages: 0, memoryReads: 0, memoryWrites: 0 },
      { computeUnits: 100, timeMs: 1000 }, 500,
    );
    expect(result.beq).toBeCloseTo(1.2096);
    expect(result.feasibility).toBe(0.85);
    expect(() => calculateBeq(
      { quality: 80, novelty: 70, robustness: 90, feasibility: 85, emergence: 60 },
      { inputTokens: null, outputTokens: null, computeUnits: null, toolCalls: null, messages: 0, memoryReads: 0, memoryWrites: 0 },
      { computeUnits: 100, timeMs: 1000 }, 500,
    )).toThrow();
    expect(() => calculateBeq(
      { quality: 101, novelty: 70, robustness: 90, feasibility: 85, emergence: 60 },
      { inputTokens: 1, outputTokens: 1, computeUnits: 50, toolCalls: 1, messages: 0, memoryReads: 0, memoryWrites: 0 },
      { computeUnits: 100, timeMs: 1000 }, 500,
    )).toThrow();
  });
});
