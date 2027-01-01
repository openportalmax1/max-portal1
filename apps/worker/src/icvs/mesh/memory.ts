import type{CiebMemoryRecord,FiveIcvLane}from"./types.js";
/** Append-only run-scoped memory; analytical lanes see shared records, Synthesiser sees all. */
export class CiebMeshMemory{
 private records:CiebMemoryRecord[]=[];private sequence=0;
 append(input:Omit<CiebMemoryRecord,"id">):CiebMemoryRecord{
  if(!input.runId.trim()||!input.taskId.trim()||!input.content.trim())throw new Error("Memory requires run, task and content");
  const record={...input,id:"cieb-memory-"+(++this.sequence),sourceRefs:[...new Set(input.sourceRefs)]};this.records.push(record);return record;
 }
 readForLane(actor:FiveIcvLane,runId:string):readonly CiebMemoryRecord[]{
  return this.records.filter(r=>r.runId===runId&&(r.visibility==="shared"||actor==="synthesiser"));
 }
 snapshot(runId:string):readonly CiebMemoryRecord[]{return this.records.filter(r=>r.runId===runId).map(r=>({...r,sourceRefs:[...r.sourceRefs]}));}
}
