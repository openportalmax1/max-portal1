// These suites require Node SQLite or the checkout filesystem, unavailable in workerd.
export const nodeOnlySuites = [
  "tests/unit/commerce-exceptions.spec.ts",
  "tests/unit/market-advancement.spec.ts",
  "tests/unit/notification-outbox.spec.ts",
  "tests/unit/sports/report-delivery.test.ts",
  "tests/unit/marketplace-operations.spec.ts",
];

export default { test: { include: nodeOnlySuites } };
