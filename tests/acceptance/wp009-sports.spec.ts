import { applyD1Migrations, env } from "cloudflare:test";
import type { D1Migration } from "@cloudflare/vitest-plugin";
import { beforeAll, expect, it } from "vitest";
import market from "../../apps/worker/src/marketplace-worker";
import type { Env } from "../../apps/worker/src/types";

const bindings = env as unknown as { PAYMENT_TEST_DB: D1Database; TEST_MARKET: D1Migration[] };
const origin = "https://market.test";

beforeAll(async () => {
  await applyD1Migrations(bindings.PAYMENT_TEST_DB, bindings.TEST_MARKET);
});

it("keeps Portal-owned sports data and service bindings outside the Marketplace customer compartment", async () => {
  const marketplace = {
    MARKETPLACE_DB: bindings.PAYMENT_TEST_DB,
    MARKETPLACE_DOMAIN: "staging",
    ENVIRONMENT: "staging",
    MARKETPLACE_ORIGIN: origin,
    ALLOWED_ORIGINS: origin,
  } as Env;

  expect(marketplace.SPORTS_API).toBeUndefined();
  const response = await market.fetch(
    new Request(`${origin}/api/sports/mission-control`),
    marketplace,
  );
  expect(response.status).toBe(404);
  expect(
    await bindings.PAYMENT_TEST_DB.prepare(
      "SELECT name FROM sqlite_schema WHERE name='sports_teams'",
    ).first(),
  ).toBeNull();
});
