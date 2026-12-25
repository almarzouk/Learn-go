CREATE TABLE books (
  id       bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  isbn     text NOT NULL UNIQUE,
  title    text NOT NULL,
  author   text NOT NULL,
  price    numeric(10,2) NOT NULL CHECK (price >= 0),
  stock    integer NOT NULL DEFAULT 0 CHECK (stock >= 0),
  version  integer NOT NULL DEFAULT 1
);
CREATE INDEX books_title_idx ON books (lower(title) text_pattern_ops);

CREATE TABLE orders (
  id               bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email            text NOT NULL,
  status           text NOT NULL DEFAULT 'new'
                   CHECK (status IN ('new', 'approved', 'paid', 'shipped', 'cancelled')),
  idempotency_key  text NOT NULL UNIQUE,
  created_at       timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE order_items (
  order_id  bigint NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
  book_id   bigint NOT NULL REFERENCES books (id),
  quantity  integer NOT NULL CHECK (quantity > 0),
  price     numeric(10,2) NOT NULL CHECK (price >= 0),
  PRIMARY KEY (order_id, book_id)
);
