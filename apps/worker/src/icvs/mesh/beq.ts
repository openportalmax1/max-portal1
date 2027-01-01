import type { CiebBeqResult, CiebBudget, CiebEvaluation, CiebUsage } from "./types.js";
const norm = (value: number, name: string) => {
  if (!Number.isFinite(value) || value < 0 || value > 100) throw new RangeError(name + " must be 0..100");
  return value / 100;
};
/** Proposed BEQ v0.1; feasibility remains a separate gate, not a multiplier. */
export function calculateBeq(e: CiebEvaluation, u: CiebUsage, b: CiebBudget, elapsedMs: number): CiebBeqResult {
  if (!Number.isFinite(b.computeUnits) || b.computeUnits <= 0 || !Number.isFinite(b.timeMs) || b.timeMs <= 0 ||
      u.computeUnits === null || !Number.isFinite(u.computeUnits) || u.computeUnits <= 0 ||
      !Number.isFinite(elapsedMs) || elapsedMs <= 0) {
    throw new RangeError("Positive, known compute/time values required");
  }
  const quality = norm(e.quality, "Quality");
  const novelty = norm(e.novelty, "Novelty");
  const robustness = norm(e.robustness, "Robustness");
  const emergence = norm(e.emergence, "Emergence");
  const feasibility = norm(e.feasibility, "Feasibility");
  const computeRatio = u.computeUnits / b.computeUnits;
  const timeRatio = elapsedMs / b.timeMs;
  return {
    beq: quality * novelty * robustness * emergence / (computeRatio * timeRatio),
    normalized: { quality, novelty, robustness, emergence, computeRatio, timeRatio },
    feasibility,
  };
}
