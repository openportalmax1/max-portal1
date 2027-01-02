import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";

const bindings = env as unknown as {
  PROJECT_ICV_SCHEMA_TEST_DB: D1Database;
  TEST_PROJECT_ICV_MIGRATION_BASE64: string;
};
const db = bindings.PROJECT_ICV_SCHEMA_TEST_DB;
const executeMigration = async (sql: string) => {
  // Prepare one complete top-level statement at a time. D1 exec splits scripts
  // on semicolons and therefore cannot safely execute CREATE TRIGGER bodies.
  for (const statement of sql.split(/;\s*(?=CREATE\s|$)/i).map((part) => part.trim()).filter(Boolean)) {
    await db.prepare(statement).run();
  }
};
const decodeMigration=(value:string)=>new TextDecoder().decode(Uint8Array.from(atob(value),(character)=>character.charCodeAt(0)));
const rollback = [
  "DROP TRIGGER IF EXISTS project_icv_no_delete",
  "DROP TRIGGER IF EXISTS project_icv_response_immutable",
  "DROP INDEX IF EXISTS project_icv_operations_status",
  "DROP TABLE IF EXISTS project_icv_operations",
].join(";");

beforeEach(async () => {
  await db.exec(rollback);
  await executeMigration(decodeMigration(bindings.TEST_PROJECT_ICV_MIGRATION_BASE64));
});

describe("isolated Project ICV executor schema", () => {
  it("creates only the executor-owned journal with no Portal foreign keys", async () => {
    const tables = await db.prepare(
      "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_cf_%' ORDER BY name",
    ).all<{ name: string }>();
    expect(tables.results).toEqual([{ name: "project_icv_operations" }]);
    const foreignKeys = await db.prepare("PRAGMA foreign_key_list(project_icv_operations)").all();
    expect(foreignKeys.results).toEqual([]);
    const columns = await db.prepare("PRAGMA table_info(project_icv_operations)").all<{ name: string }>();
    expect(columns.results.map((column) => column.name)).toEqual([
      "step_id", "project_id", "request_hash", "model", "status", "response",
      "lease_until", "created_at", "updated_at",
    ]);
    const index = await db.prepare(
      "SELECT name FROM sqlite_master WHERE type='index' AND name='project_icv_operations_status'",
    ).first();
    expect(index).not.toBeNull();
  });

  it("supports running-to-terminal transitions and immutable terminal records", async () => {
    await db.prepare("INSERT INTO project_icv_operations (step_id,project_id,request_hash,model,status,lease_until,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?)")
      .bind("step-1", "project-1", "hash", "model", "running", "2099-01-01", "2027-01-01", "2027-01-01").run();
    await db.prepare("UPDATE project_icv_operations SET status='completed',response='{}' WHERE step_id='step-1'").run();
    await expect(db.prepare("UPDATE project_icv_operations SET response='{}' WHERE step_id='step-1'").run())
      .rejects.toThrow(/immutable/);
    await expect(db.prepare("DELETE FROM project_icv_operations WHERE step_id='step-1'").run())
      .rejects.toThrow(/immutable/);
    await db.prepare("INSERT INTO project_icv_operations (step_id,project_id,request_hash,model,status,lease_until,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?)")
      .bind("step-2", "project-1", "hash", "model", "running", "2099-01-01", "2027-01-01", "2027-01-01").run();
    await db.prepare("UPDATE project_icv_operations SET status='uncertain' WHERE step_id='step-2'").run();
    await expect(db.prepare("UPDATE project_icv_operations SET status='running' WHERE step_id='step-2'").run())
      .rejects.toThrow(/immutable/);
  });

  it("rejects invalid statuses and malformed JSON responses", async () => {
    await expect(db.prepare("INSERT INTO project_icv_operations (step_id,project_id,request_hash,model,status,lease_until,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?)")
      .bind("bad-status", "project-1", "hash", "model", "paid", "2099-01-01", "2027-01-01", "2027-01-01").run())
      .rejects.toThrow(/CHECK/);
    await expect(db.prepare("INSERT INTO project_icv_operations (step_id,project_id,request_hash,model,status,response,lease_until,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?)")
      .bind("bad-json", "project-1", "hash", "model", "running", "not-json", "2099-01-01", "2027-01-01", "2027-01-01").run())
      .rejects.toThrow(/CHECK/);
  });
});
