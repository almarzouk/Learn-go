CREATE TABLE suppliers (
  id     bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name   text NOT NULL UNIQUE,
  email  text NOT NULL
);

ALTER TABLE books
  ADD COLUMN supplier_id       bigint REFERENCES suppliers (id),
  ADD COLUMN reorder_level     integer NOT NULL DEFAULT 3 CHECK (reorder_level >= 0),
  ADD COLUMN reorder_quantity  integer NOT NULL DEFAULT 10 CHECK (reorder_quantity > 0);

-- Written in the same transaction as the sale, read later by the worker.
CREATE TABLE restock_events (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  book_id     bigint NOT NULL REFERENCES books (id),
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE restock_drafts (
  id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  book_id      bigint NOT NULL REFERENCES books (id),
  supplier_id  bigint NOT NULL REFERENCES suppliers (id),
  quantity     integer NOT NULL CHECK (quantity > 0),
  body         text NOT NULL,
  status       text NOT NULL DEFAULT 'waiting'
               CHECK (status IN ('waiting', 'approved', 'sent', 'failed', 'received', 'rejected')),
  created_at   timestamptz NOT NULL DEFAULT now(),
  decided_by   text,
  decided_at   timestamptz,
  attempts     integer NOT NULL DEFAULT 0,
  next_try_at  timestamptz NOT NULL DEFAULT now(),
  last_error   text,
  sent_at      timestamptz,
  -- Nothing leaves the state "waiting" without a name and a time.
  CONSTRAINT decided_by_a_person
    CHECK (status = 'waiting' OR (decided_by IS NOT NULL AND decided_at IS NOT NULL))
);
-- One open draft for each book, however many events arrive.
CREATE UNIQUE INDEX one_open_draft ON restock_drafts (book_id)
  WHERE status IN ('waiting', 'approved', 'sent', 'failed');
