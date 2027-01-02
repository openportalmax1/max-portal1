import { env } from "cloudflare:test";
import { beforeEach } from "vitest";

// Synthetic legacy-store fixture only. Real Marketplace staging starts in "hold".
// Tests that exercise a hold explicitly set the record back to hold in that test.
beforeEach(async () => {
  const db = env.DB;
  const control = await db.prepare(
    "SELECT name FROM sqlite_schema WHERE type='table' AND name='marketplace_commerce_control'",
  ).first();
  if (!control) return;
  await db.prepare(`UPDATE marketplace_commerce_control
    SET state='clear', source='portal-governor',
      reason='Synthetic test fixture only; never valid outside the test database',
      proof_digest=?, verified_at=datetime('now'),
      valid_until=datetime('now','+1 hour'), updated_at=CURRENT_TIMESTAMP
    WHERE id=1`).bind("a".repeat(64)).run();
});
