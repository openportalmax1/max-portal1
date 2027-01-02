import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

test("Project ICV owns an isolated operation and provider-accounting schema", (t) => {
  const db = new DatabaseSync(":memory:");
  t.after(() => db.close());
  for (const file of [
    "apps/project-icv/d1/migrations/0001_project_icv_operations.sql",
    "apps/project-icv/d1/migrations/0002_workers_ai_accounting.sql",
  ]) db.exec(readFileSync(file, "utf8"));

  const tables = new Set(db.prepare("SELECT name FROM sqlite_schema WHERE type='table'").all().map((row) => row.name));
  for (const name of [
    "project_icv_operations",
    "workers_ai_neuron_reservations",
    "beemax_call_accounting",
    "provider_observations",
  ]) assert.ok(tables.has(name), "missing Project ICV-owned table: " + name);

  for (const forbidden of [
    "staff_sessions",
    "workflows",
    "icv_registry",
    "capability_registry",
    "orchestration_projects",
    "orchestration_steps",
    "icv_assignments",
    "security_audit",
    "products",
    "factory_runs",
  ]) assert.equal(tables.has(forbidden), false, "Portal-owned table leaked into Project ICV: " + forbidden);

  assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);
  const now = new Date().toISOString();
  db.prepare(`INSERT INTO project_icv_operations
    (step_id,project_id,request_hash,model,status,lease_until,created_at,updated_at)
    VALUES(?,?,?,?,?,?,?,?)`).run("step-1","project-1","hash","test-model","running",
      new Date(Date.now()+60000).toISOString(),now,now);
  db.prepare("UPDATE project_icv_operations SET status='completed',response=?,updated_at=? WHERE step_id=?")
    .run(JSON.stringify({stepId:"step-1"}),new Date().toISOString(),"step-1");
  assert.throws(() => db.prepare("UPDATE project_icv_operations SET response='{}' WHERE step_id='step-1'").run(), /immutable/);
  assert.throws(() => db.prepare("DELETE FROM project_icv_operations WHERE step_id='step-1'").run(), /immutable/);

  db.prepare("INSERT INTO workers_ai_neuron_reservations(operation_id,utc_day,neurons) VALUES(?,?,?)")
    .run("project-icv-step-1","2027-01-01",100);
  assert.equal(db.prepare("SELECT SUM(neurons) AS used FROM workers_ai_neuron_reservations").get().used,100);
  db.prepare("INSERT INTO provider_observations(provider_id,kind,status,operation_id,metadata,created_at) VALUES(?,?,?,?,?,?)")
    .run("workers-ai","health","CONNECTED","health-1","{}",now);
  assert.equal(db.prepare("SELECT count(*) AS n FROM provider_observations").get().n,1);
});
