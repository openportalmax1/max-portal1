-- Marketplace owns a fail-closed commerce-control projection; it never queries Portal access_audit.
CREATE TABLE marketplace_commerce_control (
  id INTEGER PRIMARY KEY CHECK(id=1),
  state TEXT NOT NULL CHECK(state IN ('hold','clear')),
  source TEXT NOT NULL CHECK(source IN ('bootstrap','portal-governor')),
  reason TEXT NOT NULL CHECK(length(trim(reason)) BETWEEN 1 AND 500),
  proof_digest TEXT,
  verified_at TEXT,
  valid_until TEXT,
  updated_at TEXT NOT NULL,
  CHECK(
    (state='hold' AND source='bootstrap' AND proof_digest IS NULL AND verified_at IS NULL AND valid_until IS NULL)
    OR
    (state='clear' AND source='portal-governor' AND length(proof_digest)=64 AND verified_at IS NOT NULL
      AND valid_until IS NOT NULL AND valid_until>verified_at)
  )
);
INSERT INTO marketplace_commerce_control(id,state,source,reason,proof_digest,verified_at,valid_until,updated_at)
VALUES(1,'hold','bootstrap','Commerce remains held until a verified Portal Governor clearance is projected',NULL,NULL,NULL,CURRENT_TIMESTAMP);

CREATE TABLE marketplace_commerce_control_events (
  id TEXT PRIMARY KEY,
  previous_state TEXT NOT NULL,
  next_state TEXT NOT NULL,
  source TEXT NOT NULL,
  proof_digest TEXT,
  reason TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE TRIGGER marketplace_commerce_control_no_delete
BEFORE DELETE ON marketplace_commerce_control
BEGIN SELECT RAISE(ABORT,'commerce control state is immutable'); END;
CREATE TRIGGER marketplace_commerce_control_no_unverified_clear
BEFORE UPDATE OF state,source,proof_digest,verified_at,valid_until ON marketplace_commerce_control
WHEN NEW.state='clear' AND (
  NEW.source!='portal-governor' OR NEW.proof_digest IS NULL OR length(NEW.proof_digest)!=64
  OR NEW.verified_at IS NULL OR NEW.valid_until IS NULL OR NEW.valid_until<=NEW.verified_at
)
BEGIN SELECT RAISE(ABORT,'verified Portal Governor clearance required'); END;
CREATE TRIGGER marketplace_commerce_control_audit
AFTER UPDATE ON marketplace_commerce_control
WHEN OLD.state!=NEW.state OR OLD.proof_digest IS NOT NEW.proof_digest
BEGIN
  INSERT INTO marketplace_commerce_control_events(id,previous_state,next_state,source,proof_digest,reason,updated_at)
  VALUES(lower(hex(randomblob(16))),OLD.state,NEW.state,NEW.source,NEW.proof_digest,NEW.reason,NEW.updated_at);
END;

-- Nonce receipts belong to Marketplace; never depend on Portal access_audit.
CREATE TABLE marketplace_control_receipts (
  id TEXT PRIMARY KEY,
  actor TEXT NOT NULL,
  action TEXT NOT NULL,
  resource TEXT NOT NULL,
  status INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
