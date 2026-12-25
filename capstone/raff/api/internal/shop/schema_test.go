package shop_test

import (
	"testing"

	"raff/internal/shoptest"
)

// The rules that hold even when somebody writes to the database without our code.
func TestTheDatabaseRefuses(t *testing.T) {
	_, db := shoptest.New(t)
	shoptest.AddBook(t, db, "9799000000011", "كتاب", 1)
	db.Exec(t.Context(), `INSERT INTO suppliers (name, email) VALUES ('س', 's@supplier.example')`)
	db.Exec(t.Context(), `INSERT INTO orders (email, idempotency_key) VALUES ('a@shop.example', 'k')`)
	db.Exec(t.Context(), `INSERT INTO restock_drafts (book_id, supplier_id, quantity, body) VALUES (1, 1, 5, 'x')`)

	for constraint, sql := range map[string]string{
		"books_stock_check":   `UPDATE books SET stock = stock - 2`,
		"books_isbn_key":      `INSERT INTO books (isbn, title, author, price) VALUES ('9799000000011', 'ن', 'ك', 1)`,
		"orders_customer_key": `INSERT INTO orders (email, idempotency_key) VALUES ('a@shop.example', 'k')`,
		"decided_by_a_person": `UPDATE restock_drafts SET status = 'sent', sent_at = now()`,
		"one_open_draft":      `INSERT INTO restock_drafts (book_id, supplier_id, quantity, body) VALUES (1, 1, 5, 'y')`,
	} {
		_, err := db.Exec(t.Context(), sql)
		if got := constraintOf(err); got != constraint {
			t.Errorf("%s: got %q (%v)", constraint, got, err)
		}
	}
}

func TestMigrateTwice(t *testing.T) {
	store, _ := shoptest.New(t) // the first time is in here
	if err := store.Migrate(t.Context(), func(name string) { t.Errorf("%s ran again", name) }); err != nil {
		t.Error(err)
	}
}
