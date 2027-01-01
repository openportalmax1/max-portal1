import { describe, expect, it } from "vitest";
import marketplace, { isStagingCatalogueRequest } from "../src/marketplace-worker";

describe("Marketplace staging public catalogue boundary", () => {
  it("allows only the explicit public catalogue GET routes", () => {
    for (const path of [
      "/api/products",
      "/api/games",
      "/api/apps",
      "/api/art",
      "/api/media",
      "/api/sports",
      "/api/institute",
      "/api/products/a-valid-slug-123",
      "/api/creators/a-valid-creator",
    ]) expect(isStagingCatalogueRequest(new Request("https://marketplace-staging.test" + path))).toBe(true);
  });

  it("rejects identity, purchasing, payment, fulfilment, staff, intake and mission-control routes", () => {
    for (const path of [
      "/api/auth/start",
      "/api/account",
      "/api/orders",
      "/api/orders/00000000-0000-0000-0000-000000000000/checkout",
      "/api/offers/review",
      "/api/downloads",
      "/api/downloads/resolve",
      "/api/wardrobe/checkout",
      "/api/marketplace/interests",
      "/api/marketplace/opportunities",
      "/api/marketplace/listings",
      "/api/sports/mission-control",
      "/api/staff",
    ]) expect(isStagingCatalogueRequest(new Request("https://marketplace-staging.test" + path))).toBe(false);
  });

  it("rejects non-GET methods and malformed or nested catalogue paths", () => {
    for (const method of ["POST", "PUT", "PATCH", "DELETE", "HEAD"]) {
      expect(isStagingCatalogueRequest(new Request("https://marketplace-staging.test/api/products", { method }))).toBe(false);
    }
    for (const path of [
      "/api/products/",
      "/api/products/slug/checkout",
      "/api/products/UPPERCASE",
      "/api/creators/",
      "/api/creators/a/b",
      "/api/games/checkout",
    ]) expect(isStagingCatalogueRequest(new Request("https://marketplace-staging.test" + path))).toBe(false);
  });

  it("returns 404 for commerce and identity routes at the actual public staging Worker boundary", async () => {
    const origin = "https://marketplace-staging.test";
    const env = {
      ENVIRONMENT: "staging",
      MARKETPLACE_DOMAIN: "staging",
      MARKETPLACE_ORIGIN: origin,
      ALLOWED_ORIGINS: origin,
    } as never;
    for (const path of ["/api/auth/start", "/api/orders", "/api/downloads", "/api/wardrobe/checkout"]) {
      const response = await marketplace.fetch(new Request(origin + path, {
        method: "POST",
        headers: { Origin: origin, "Content-Type": "application/json" },
        body: "{}",
      }), env);
      expect(response.status).toBe(404);
    }
  });
});
