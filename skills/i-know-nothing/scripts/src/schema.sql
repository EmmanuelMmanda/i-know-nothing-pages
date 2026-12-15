-- A transaction is one immutable row. Only revision 1 carries the priced order.
CREATE TABLE IF NOT EXISTS order_log (
  site TEXT NOT NULL,
  id TEXT NOT NULL,
  version INTEGER NOT NULL CHECK (version >= 1),
  owner TEXT NOT NULL,
  actor TEXT NOT NULL,
  request_key TEXT NOT NULL,
  request_hash TEXT NOT NULL,
  details TEXT,
  action TEXT NOT NULL CHECK (action IN ('create','advance','pay','cancel')),
  status TEXT NOT NULL CHECK (status IN ('new','working','ready','collected','cancelled')),
  amount INTEGER NOT NULL CHECK (amount >= 0),
  paid INTEGER NOT NULL CHECK (paid >= 0),
  at TEXT NOT NULL,
  PRIMARY KEY (site,id,version),
  UNIQUE (site,actor,request_key),
  CHECK ((version = 1 AND action = 'create' AND details IS NOT NULL)
      OR (version > 1 AND action <> 'create' AND details IS NULL)),
  CHECK ((action = 'pay' AND amount > 0) OR (action <> 'pay' AND amount = 0))
);
CREATE INDEX IF NOT EXISTS order_owner ON order_log (site,owner,id,version);
