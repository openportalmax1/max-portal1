// Test-only synthetic clearance for legacy shared-store commerce tests.
// Isolated Marketplace staging tests intentionally leave the control record held.
export async function grantSyntheticCommerceClearance(db: D1Database): Promise<void> {
  await db.prepare(`UPDATE marketplace_commerce_control
    SET state='clear', source='portal-governor',
      reason='Synthetic test fixture only; never valid outside the test database',
      proof_digest=?, verified_at=datetime('now'),
      valid_until=datetime('now','+1 hour'), updated_at=CURRENT_TIMESTAMP
    WHERE id=1`).bind("a".repeat(64)).run();
}
