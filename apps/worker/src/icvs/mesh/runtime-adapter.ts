import type { ICVExecutionService } from "../runtime/execution.js";
import type { ICVRegistry } from "../runtime/registry.js";
import type { ICV } from "../runtime/types.js";
import type { CiebLaneInput, CiebContribution, CiebSynthesis, FiveIcvHandlers, FiveIcvLane } from "./types.js";

const DEFINITIONS: readonly { lane: FiveIcvLane; id: string; name: string; objective: string; capability: string }[] = [
  { lane: "architect", id: "max-chess-cieb-architect", name: "MAX-CHESS Architect ICV", objective: "Map product architecture, interfaces and dependencies.", capability: "max-chess.cieb.architecture" },
  { lane: "researcher", id: "max-chess-cieb-researcher", name: "MAX-CHESS Researcher ICV", objective: "Verify source evidence, provenance and claims.", capability: "max-chess.cieb.research" },
  { lane: "market", id: "max-chess-cieb-market", name: "MAX-CHESS Market ICV", objective: "Assess customer demand, commercial readiness and monetisation.", capability: "max-chess.cieb.market" },
  { lane: "risk", id: "max-chess-cieb-risk", name: "MAX-CHESS Risk ICV", objective: "Identify technical, security, operational and release risks.", capability: "max-chess.cieb.risk" },
  { lane: "synthesiser", id: "max-chess-cieb-synthesiser", name: "MAX-CHESS Synthesiser ICV", objective: "Integrate lane outputs, resolve conflicts and preserve unknowns.", capability: "max-chess.cieb.synthesis" },
];

/** Registers five distinct identities in the existing in-memory ICV registry. Does not activate them. */
export function registerFiveIcvIdentities(registry: ICVRegistry, now = new Date().toISOString()) {
  return DEFINITIONS.map((definition) => registry.register({
    id: definition.id,
    name: definition.name,
    role: "custom",
    version: "0.1.0",
    objectives: [definition.objective],
    capabilities: [definition.capability],
    confidence: 0,
    effectiveness: 0,
    memoryIds: [],
    createdAt: now,
    updatedAt: now,
  } satisfies ICV));
}

/** Bridges the experimental mesh to the existing deployed-state/trusted-handler execution contract. */
export function createRuntimeBackedFiveIcvHandlers(execution: ICVExecutionService): FiveIcvHandlers {
  const invoke = async (lane: FiveIcvLane, input: CiebLaneInput): Promise<unknown> => {
    const definition = DEFINITIONS.find((item) => item.lane === lane)!;
    const result = await execution.execute(definition.id, {
      id: `${input.runId}:${input.mission.id}:${input.mission.taskId}:${lane}`,
      objective: input.mission.objective,
      input,
      capability: definition.capability,
    });
    if (!result.success) {
      throw new Error(`Existing ICV runtime did not execute ${lane}; verify registration, lifecycle and trusted handler binding.`);
    }
    return result.output;
  };
  return {
    architect: { execute: async (input) => await invoke("architect", input) as CiebContribution },
    researcher: { execute: async (input) => await invoke("researcher", input) as CiebContribution },
    market: { execute: async (input) => await invoke("market", input) as CiebContribution },
    risk: { execute: async (input) => await invoke("risk", input) as CiebContribution },
    synthesiser: { execute: async (input) => await invoke("synthesiser", input) as CiebSynthesis },
  };
}
