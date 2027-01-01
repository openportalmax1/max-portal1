import { beforeAll, describe, expect, it } from "vitest";
import { createExecutionContext, env } from "cloudflare:test";
import { handleProjectICV } from "../../apps/worker/src/project-icv-gateway";
import { signProjectIcvRequest } from "../../apps/worker/src/project-icv-contract";
import type { Env } from "../../apps/worker/src/types";

type IsolatedTestEnv = Env & {
  PROJECT_ICV_TEST_DB: D1Database;
  TEST_PROJECT_ICV_MIGRATION_BASE64: string;
  TEST_PROJECT_ICV_ACCOUNTING_MIGRATION_BASE64: string;
};
const bindings=env as unknown as IsolatedTestEnv;
const decodeMigration=(value:string)=>new TextDecoder().decode(Uint8Array.from(atob(value),(character)=>character.charCodeAt(0)));
const executeMigration=async(db:D1Database,sql:string)=>{
  // Keep semicolons inside CREATE TRIGGER bodies; submit each top-level statement separately.
  for(const statement of sql.split(/;\s*(?=CREATE\s|$)/i).map((part)=>part.trim()).filter(Boolean)) await db.exec(`${statement};`);
};
const secret="isolated-project-icv-test-secret-at-least-32-bytes";
const aiCalls:Array<{model:string;input:unknown}>=[];
const ai={run:async(model:string,input:unknown)=>{
  aiCalls.push({model,input});
  return {response:"Isolated draft for Governor review",usage:{prompt_tokens:18,completion_tokens:4}};
}};
const executorEnv={...bindings,DB:bindings.PROJECT_ICV_TEST_DB,AI:ai,PROJECT_ICV_EXECUTOR_ENABLED:"true",PROJECT_ICV_EXECUTOR_SECRET:secret,
  PROJECT_ICV_PROVIDER_ID:"workers-ai",PROJECT_ICV_MODEL:"@cf/meta/llama-3.1-8b-instruct-fp8-fast",
  BEEMAX_REASONING_MODEL:"@cf/meta/llama-3.1-8b-instruct-fp8-fast",BEEMAX_MAX_BILLED_USD:"0.00",BEEMAX_DAILY_FREE_NEURON_LIMIT:"9000"} as unknown as Env;

beforeAll(async()=>{
  await executeMigration(bindings.PROJECT_ICV_TEST_DB,decodeMigration(bindings.TEST_PROJECT_ICV_MIGRATION_BASE64));
  await executeMigration(bindings.PROJECT_ICV_TEST_DB,decodeMigration(bindings.TEST_PROJECT_ICV_ACCOUNTING_MIGRATION_BASE64));
});

describe("isolated Project ICV executor",()=>{
  it("executes, journals and replays using only its own D1 schema",async()=>{
    const body={
      projectId:"project-1",stepId:"step-1",workflowId:"workflow-1",assignmentId:"assignment-1",
      actorId:"governor",icvId:"analysis-icv",capability:"analysis",stepKey:"analysis",
      task:"Analyze the reviewed input",leaseExpiresAt:new Date(Date.now()+60000).toISOString(),
      maxLayer:null,reviewedInputs:[],
    };
    const signedRequest=async(value:typeof body)=>{
      const raw=JSON.stringify(value),timestamp=String(Date.now());
      const signature=await signProjectIcvRequest(secret,timestamp,value.stepId,raw);
      return new Request("https://project-icv.internal/execute",{method:"POST",headers:{
        "Content-Type":"application/json","Idempotency-Key":value.stepId,
        "X-MAX-ICV-Timestamp":timestamp,"X-MAX-ICV-Signature":signature,
      },body:raw});
    };
    const first=await handleProjectICV(await signedRequest(body),executorEnv,createExecutionContext());
    expect(first.status).toBe(200);
    expect(await first.json()).toMatchObject({projectId:"project-1",stepId:"step-1",payload:{requiresReview:true}});

    const renewed={...body,leaseExpiresAt:new Date(Date.now()+90000).toISOString()};
    const replay=await handleProjectICV(await signedRequest(renewed),executorEnv,createExecutionContext());
    expect(replay.status).toBe(200);
    expect(await replay.json()).toMatchObject({stepId:"step-1",summary:"analysis-icv generated a draft for review."});

    const signed=await signedRequest(renewed);
    const tampered=new Request(signed.url,{method:"POST",headers:signed.headers,body:JSON.stringify({...renewed,task:"Altered after signing"})});
    expect((await handleProjectICV(tampered,executorEnv,createExecutionContext())).status).toBe(401);
    expect(aiCalls).toHaveLength(1);
    expect(aiCalls[0].model).toBe("@cf/meta/llama-3.1-8b-instruct-fp8-fast");

    expect(await bindings.PROJECT_ICV_TEST_DB.prepare("SELECT status,model FROM project_icv_operations WHERE step_id='step-1'").first())
      .toMatchObject({status:"completed",model:"@cf/meta/llama-3.1-8b-instruct-fp8-fast"});
    expect(await bindings.PROJECT_ICV_TEST_DB.prepare("SELECT COUNT(*) AS count FROM beemax_call_accounting").first()).toMatchObject({count:1});
    expect(await bindings.PROJECT_ICV_TEST_DB.prepare("SELECT COUNT(*) AS count FROM workers_ai_neuron_reservations").first()).toMatchObject({count:1});
    expect(await bindings.PROJECT_ICV_TEST_DB.prepare("SELECT COUNT(*) AS count FROM provider_observations WHERE provider_id='workers-ai' AND kind='success'").first()).toMatchObject({count:1});
    const tableResult=await bindings.PROJECT_ICV_TEST_DB.prepare("SELECT name FROM sqlite_schema WHERE type='table'").all();
    const tables=new Set(tableResult.results.map((row)=>row.name));
    for(const forbidden of ["staff_sessions","workflows","icv_registry","capability_registry","orchestration_projects","orchestration_steps"])
      expect(tables.has(forbidden),forbidden).toBe(false);
  });
});
