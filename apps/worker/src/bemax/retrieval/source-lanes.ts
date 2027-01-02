import type { MemoryNode } from "../memory-graph/types.js";
import type { ImportedSourceFinding } from "./external-source-adapter.js";

/**
 * The chat context boundary keeps canonical MAX memories and imported
 * historical quotations in separate collections. Consumers must render and
 * reason about each lane according to its own trust contract.
 */
export interface BemaxRetrievalLanes {
  nativeMemories: MemoryNode[];
  importedSources: ImportedSourceFinding[];
}

/**
 * Compose already-authorized retrieval results without converting, merging,
 * promoting, or relabelling imported source records as native MAX memories.
 *
 * This function intentionally accepts no owner ID and performs no retrieval:
 * callers must first obtain a trusted owner principal at the request boundary.
 */
export function composeBemaxRetrievalLanes(
  nativeMemories: MemoryNode[],
  importedSources: ImportedSourceFinding[],
): BemaxRetrievalLanes {
  return {
    nativeMemories: [...nativeMemories],
    importedSources: [...importedSources],
  };
}
