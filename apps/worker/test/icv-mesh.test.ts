import { describe, expect, it } from "vitest";
import { calculateBeq } from "../src/icvs/mesh/beq";
import { CiebMeshMemory } from "../src/icvs/mesh/memory";
import { FiveIcvMesh } from "../src/icvs/mesh/orchestrator";
import type { CiebBudget, CiebContribution, CiebMission, FiveIcvHandlers } from "../src/icvs/mesh/types";

const mission: CiebMission = {
  id: "MAX-CHESS-CIEB-PILOT", taskId: "CH-CIEB-01",
  title: "MAX-CHESS R1 architecture and activation assessment",
  objective: "Produce a source-backed architecture, release-blocker and commercial activation plan.",
  sourceRevision: "84cfe903daf8fc238dc077580c93f3f229bd2aa9",
  sourceContext: ["Frozen repository baseline; all claims require source references."],
};
const budget: CiebBudget = { computeUnits: 100, timeMs: 60_000, inputTokens: 20_000, outputTokens: 10_000, toolCalls: 50 };
const usage = { inputTokens: 100, outputTokens: 150, computeUnits: 5, toolCalls: 2 };
function makeContribution(lane: CiebContribution["lane"]): CiebContribution {
  return { lane, summary: `${lane} result`, evidence: [{ claim: "Source-backed finding", sourceRef: "repo://fixture/source.ts", confidence: 0.9 }],
    assumptions: [], unresolved: [], usage };
}
const handlers: FiveIcvHandlers = {
  architect: { execute: async () => makeContribution("architect") },
  researcher: { execute: async () => makeContribution("researcher") },
  market: { execute: async () => makeContribution("market") },
  risk: { execute: async () => makeContribution("risk") },
  synthesiser: { execute: async ({ contributions }) => ({
    lane: "synthesiser", summary: "Integrated result", integratedFindings: contributions.map((c) => c.summary),
    acceptedEvidence: contributions.flatMap((c) => c.evidence), conflicts: [], unresolved: [], usage,
  }) },
};

describe("five-ICV CIEB mesh", () => {
  it("executes four isolated analytical lanes then a fifth synthesis lane", async () => {
    const mesh = new FiveIcvMesh();
    const result = await mesh.run("run-001", mission, budget, handlers);
    expect(result.status).toBe("completed");
    expect(result.contributions.map((c) => c.lane)).toEqual(["architect", "researcher", "market", "risk"]);
    expect(result.synthesis?.lane).toBe("synthesiser");
    expect(result.handoffs).toBe(4);
    expect(result.memory).toHaveLength(5);
  });
  it("prevents non-synthesiser lanes from reading cross-lane memory", () => {
    const memory = new CiebMeshMemory();
    memory.append("risk", { runId: "r", taskId: "t", content: "restricted", sourceRefs: [], createdAt: new Date().toISOString() });
    expect(() => memory.readForSynthesis("risk", "r")).toThrow(/Only the Synthesiser/);
    expect(memory.readForSynthesis("synthesiser", "r")).toHaveLength(1);
  });
  it("rejects a handler that impersonates another ICV lane", async () => {
    const bad = { ...handlers, architect: { execute: async () => makeContribution("risk") } };
    const result = await new FiveIcvMesh().run("run-identity", mission, budget, bad);
    expect(result.status).toBe("partial");
    expect(result.contributions[0]?.unresolved[0]).toMatch(/identity mismatch/);
  });
  it("reports aggregate budget overrun", async () => {
    const over = { ...handlers, synthesiser: { execute: async () => ({
      lane: "synthesiser" as const, summary: "too expensive", integratedFindings: [], acceptedEvidence: [],
      conflicts: [], unresolved: [], usage: { inputTokens: 30_000, outputTokens: 1, computeUnits: 1, toolCalls: 1 },
    }) } };
    const result = await new FiveIcvMesh().run("run-budget", mission, budget, over);
    expect(result.status).toBe("budget_exceeded");
  });
  it("calculates provisional BEQ and reports feasibility separately", () => {
    const result = calculateBeq({ quality: 80, novelty: 70, robustness: 90, feasibility: 85, emergence: 60 },
      { inputTokens: 100, outputTokens: 100, computeUnits: 50, toolCalls: 2 }, budget, 30_000);
    expect(result.beq).toBeCloseTo(1.2096);
    expect(result.feasibility).toBe(0.85);
  });
  it("rejects invalid score ranges", () => {
    expect(() => calculateBeq({ quality: 101, novelty: 70, robustness: 90, feasibility: 85, emergence: 60 },
      usage, budget, 1000)).toThrow(/Quality/);
  });
});
