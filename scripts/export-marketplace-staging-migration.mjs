import { mkdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { readD1Migrations } from "@cloudflare/vitest-plugin";
import { partition } from "./marketplace-schema.mjs";

const environment = process.argv[2] ?? "staging";
if (environment !== "staging") throw new Error("Only the approved disposable staging domain can be exported");

const definitions = await readD1Migrations("apps/worker/d1/migrations");
const isolated = partition(definitions, environment).market;
if (!isolated.length) throw new Error("Marketplace migration partition is empty");
const statements = isolated.flatMap(({ queries }) => queries).map((query) => query.trim()).filter(Boolean);
const sql = statements.join("\n");
const forbidden = /CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?(?:products|staff_sessions|factory_runs|security_audit|access_audit)\b/i;
if (forbidden.test(sql)) throw new Error("Portal-owned table detected in isolated Marketplace migration set");
if (!sql.includes("CREATE TABLE marketplace_domain") || !sql.includes("'disposable'") ||
    !sql.includes("marketplace_factory_refs") || !sql.includes("commerce_events") ||
    !sql.includes("CREATE TABLE marketplace_commerce_control") || !sql.includes("'hold'"))
  throw new Error("Marketplace schema boundary or commerce event journal is incomplete");

const directory = join("apps", "marketplace", "d1", "migrations");
await mkdir(directory, { recursive: true });
await rm(join(directory, "0001_marketplace_staging.sql"), { force: true });
for (const migration of isolated) {
  const fileName = migration.name.endsWith(".sql") ? migration.name : migration.name + ".sql";
  const migrationSql = migration.queries.map((query) => query.trim()).filter(Boolean).join("\n") + "\n";
  if (!migrationSql.trim()) throw new Error("Empty Marketplace migration: " + fileName);
  await writeFile(join(directory, fileName), migrationSql, { encoding: "utf8", flag: "w" });
}
console.log(JSON.stringify({ directory, environment, migrations: isolated.map((migration) => migration.name), statements: statements.length }));
