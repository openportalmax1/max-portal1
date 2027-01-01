import{describe,expect,it}from"vitest";
import{FiveIcvMesh}from"../src/icvs/mesh/orchestrator";
import{calculateBeq}from"../src/icvs/mesh/beq";
import type{CiebContribution,CiebMission,FiveIcvHandlers}from"../src/icvs/mesh/types";
const mission:CiebMission={id:"MAX-CHESS-CIEB-001",taskId:"CH-R1-ARCH",title:"MAX-CHESS R1 qualification",objective:"Produce source-backed architecture, commercial and release-risk assessment.",sourceRevision:"84cfe903daf8fc238dc077580c93f3f229bd2aa9",sourceContext:["Frozen source revision; cite paths."]};
const usage={inputTokens:10,outputTokens:20,computeUnits:5,toolCalls:1};
const c=(lane:CiebContribution["lane"]):CiebContribution=>({lane,summary:lane+" findings",evidence:[{claim:lane+" source finding",sourceRef:"repo://"+lane+"/source",confidence:.9}],assumptions:[],unresolved:[],usage});
const make=():FiveIcvHandlers=>({architect:{execute:async()=>c("architect")},researcher:{execute:async()=>c("researcher")},market:{execute:async()=>c("market")},risk:{execute:async()=>c("risk")},synthesiser:{execute:async({contributions})=>({lane:"synthesiser",summary:"Integrated assessment",integratedFindings:contributions.map(x=>x.summary),acceptedEvidence:contributions.flatMap(x=>x.evidence),conflicts:[],unresolved:[],usage})}});
describe("CIEB five-ICV coordinator",()=>{
 it("runs four distinct analytical lanes and requires synthesis",async()=>{const r=await new FiveIcvMesh().run("run-1",mission,{computeUnits:100,timeMs:5000},make());expect(r.status).toBe("completed");expect(r.contributions.map(x=>x.lane)).toEqual(["architect","researcher","market","risk"]);expect(r.synthesis?.acceptedEvidence).toHaveLength(4);expect(r.handoffs).toBe(5);expect(r.usage.computeUnits).toBe(25);});
 it("preserves lane failure without fabricating evidence",async()=>{const h=make();h.market={execute:async()=>{throw new Error("adapter unavailable");}};const r=await new FiveIcvMesh().run("run-2",mission,{computeUnits:100,timeMs:5000},h);expect(r.status).toBe("partial");expect(r.contributions.find(x=>x.lane==="market")?.evidence).toHaveLength(0);});
 it("calculates normalised BEQ and rejects out-of-range scores",()=>{const r=calculateBeq({quality:80,novelty:70,robustness:90,feasibility:85,emergence:60},{inputTokens:1,outputTokens:1,computeUnits:50,toolCalls:1},{computeUnits:100,timeMs:1000},500);expect(r.beq).toBeCloseTo(.6048);expect(r.feasibility).toBe(.85);expect(()=>calculateBeq({quality:101,novelty:70,robustness:90,feasibility:85,emergence:60},{inputTokens:1,outputTokens:1,computeUnits:50,toolCalls:1},{computeUnits:100,timeMs:1000},500)).toThrow();});
});
