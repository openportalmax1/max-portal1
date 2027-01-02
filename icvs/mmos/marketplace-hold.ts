// Only the Governor receipt review writes this action. Until receipts can be
// authoritatively scoped to orders, a held receipt denies clearance for this
// store. This neither assigns the receipt to an order nor changes its history.
export const commercialClearance =
  "EXISTS(SELECT 1 FROM marketplace_commerce_control WHERE id=1 AND state='clear' AND source='portal-governor' AND proof_digest IS NOT NULL AND verified_at IS NOT NULL AND valid_until>CURRENT_TIMESTAMP)";

export async function hasCommercialClearance(
  db: D1DatabaseSession,
): Promise<boolean> {
  try {
    const row = await db.prepare(`SELECT ${commercialClearance} AS clear`)
      .first<{ clear: number }>();
    return row?.clear === 1;
  } catch {
    return false;
  }
}
