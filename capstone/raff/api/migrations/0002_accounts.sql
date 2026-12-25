-- Who is calling. Only the hash of a token is stored.
CREATE TABLE tokens (
  token_hash  bytea PRIMARY KEY,
  email       text NOT NULL,
  role        text NOT NULL CHECK (role IN ('customer', 'admin')),
  created_at  timestamptz NOT NULL DEFAULT now(),
  expires_at  timestamptz NOT NULL DEFAULT now() + interval '90 days'
);

-- The key belongs to one customer. With a key that is unique for the whole shop,
-- a customer who sends somebody else's key would get that person's order back.
ALTER TABLE orders DROP CONSTRAINT orders_idempotency_key_key;
ALTER TABLE orders ADD CONSTRAINT orders_customer_key UNIQUE (email, idempotency_key);
-- The same key with another basket is a mistake of the caller, so we remember the basket.
ALTER TABLE orders ADD COLUMN request_hash bytea NOT NULL DEFAULT '';
