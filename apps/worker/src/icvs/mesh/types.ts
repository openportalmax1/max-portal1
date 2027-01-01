export const FIVE_ICV_LANES = ["architect", "researcher", "market", "risk", "synthesiser"] as const;
export type FiveIcvLane = typeof FIVE_ICV_LANES[number];
export type AnalysisLane = Exclude<FiveIcvLane, "synthesiser">;

export interface CiebMission {
  id: string;
  taskId: string;
  title: string;
  objective: string;
  sourceRevision: string;
  sourceContext: readonly string[];
}
export interface CiebBudget {
  computeUnits: number;
  timeMs: number;
  inputTokens: number;
  outputTokens: number;
  toolCalls: number;
}
export interface CiebUsage {
  inputTokens: number;
  outputTokens: number;
  computeUnits: number;
  toolCalls: number;
}
export interface CiebEvidence {
  claim: string;
  sourceRef: string;
  confidence: number;
}
export interface CiebContribution {
  lane: AnalysisLane;
  summary: string;
  evidence: readonly CiebEvidence[];
  assumptions: readonly string[];
  unresolved: readonly string[];
  usage: CiebUsage;
}
export interface CiebSynthesis {
  lane: "synthesiser";
  summary: string;
  integratedFindings: readonly string[];
  acceptedEvidence: readonly CiebEvidence[];
  conflicts: readonly string[];
  unresolved: readonly string[];
  usage: CiebUsage;
}
export interface CiebLaneInput {
  mission: CiebMission;
  budget: CiebBudget;
  memory: readonly CiebMemoryRecord[];
  contributions?: readonly CiebContribution[];
}
export interface CiebLaneHandler<T> {
  execute(input: CiebLaneInput): Promise<T>;
}
export interface CiebMemoryRecord {
  id: string;
  runId: string;
  taskId: string;
  lane: FiveIcvLane;
  content: string;
  sourceRefs: readonly string[];
  createdAt: string;
}
export interface CiebRunResult {
  runId: string;
  missionId: string;
  taskId: string;
  status: "completed" | "partial" | "failed" | "budget_exceeded" | "time_exceeded";
  contributions: readonly CiebContribution[];
  synthesis?: CiebSynthesis;
  memory: readonly CiebMemoryRecord[];
  usage: CiebUsage;
  elapsedMs: number;
  handoffs: number;
  budget: CiebBudget;
}
export interface CiebEvaluation {
  quality: number;
  novelty: number;
  robustness: number;
  feasibility: number;
  emergence: number;
}
export interface CiebBeqResult {
  beq: number;
  normalized: {
    quality: number;
    novelty: number;
    robustness: number;
    emergence: number;
    computeRatio: number;
    timeRatio: number;
  };
  feasibility: number;
}
