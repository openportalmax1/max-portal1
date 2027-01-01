import { env } from "cloudflare:test";
import { expect, it, vi } from "vitest";
import marketplace from "../../apps/worker/src/marketplace-worker";
import type { Env } from "../../apps/worker/src/types";

// Local binding contract only. The target Worker name must be checked separately.
const origin = "https://staging.example.invalid";
const path = "/api/sports/mission-control";
const request = () => new Request(origin + path, { headers: { Origin: origin } });
const staging = {
  ...(env as unknown as Env),
  ENVIRONMENT: "staging",
  MARKETPLACE_DOMAIN: "staging",
  ALLOWED_ORIGINS: origin,
  PORTAL_MISSION_CONTROL: undefined,
  SPORTS_TELEMETRY_TOKEN: undefined,
} as Env;

it("keeps Portal mission control unavailable in catalogue-only staging", async () => {
  const fetch = vi.fn();
  const missing = await marketplace.fetch(request(), { ...staging, SPORTS_TELEMETRY_TOKEN: "fixture" });
  expect(missing.status).toBe(404);
  const denied = await marketplace.fetch(request(), { ...staging, PORTAL_MISSION_CONTROL: { fetch } as unknown as Fetcher });
  expect(denied.status).toBe(404);
  expect(fetch).not.toHaveBeenCalled();
});

it("rejects mission-control access even if a test binding is supplied", async () => {
  const fetch = vi.fn();
  const bindings = {
    ...staging,
    PORTAL_MISSION_CONTROL: { fetch } as unknown as Fetcher,
    SPORTS_TELEMETRY_TOKEN: "fixture",
  };
  const response = await marketplace.fetch(request(), bindings);
  expect(response.status).toBe(404);
  expect(fetch).not.toHaveBeenCalled();
});
