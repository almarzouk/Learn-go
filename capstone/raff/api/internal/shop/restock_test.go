package shop_test

import (
	"context"
	"errors"
	"fmt"
	"testing"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"

	"raff/internal/shop"
	"raff/internal/shoptest"
)

func constraintOf(err error) string {
	var pg *pgconn.PgError
	if errors.As(err, &pg) {
		return pg.ConstraintName
	}
	return ""
}

func withSupplier(t *testing.T, db *pgx.Conn, stock int) (book int64) {
	book = shoptest.AddBook(t, db, "9799000000011", "كتاب", stock)
	_, err := db.Exec(t.Context(), `
		WITH s AS (INSERT INTO suppliers (name, email) VALUES ('مورّد', 's@supplier.example') RETURNING id)
		UPDATE books SET supplier_id = s.id FROM s`)
	if err != nil {
		t.Fatal(err)
	}
	return book
}

func TestLowStockTwiceMakesOneDraft(t *testing.T) {
	store, db := shoptest.New(t)
	book := withSupplier(t, db, 4) // the level is 3
	for i := range 3 {             // 3 is not low; 2 and 1 are
		if _, _, err := store.PlaceOrder(t.Context(), "lina@shop.example", fmt.Sprintf("key-%05d", i), []shop.Item{{BookID: book, Quantity: 1}}); err != nil {
			t.Fatal(err)
		}
		if _, err := store.WriteDrafts(t.Context()); err != nil {
			t.Fatal(err)
		}
	}
	drafts, err := store.Drafts(t.Context(), "")
	if err != nil || len(drafts) != 1 || drafts[0].Status != "waiting" {
		t.Fatalf("got %+v, %v; want one waiting draft", drafts, err)
	}
}

func TestNothingIsSentWithoutAPerson(t *testing.T) {
	store, db := shoptest.New(t)
	book := withSupplier(t, db, 3)
	store.PlaceOrder(t.Context(), "lina@shop.example", "key-00001", []shop.Item{{BookID: book, Quantity: 1}})
	store.WriteDrafts(t.Context())
	drafts, _ := store.Drafts(t.Context(), "waiting")
	draft := drafts[0].ID

	mails := 0
	send := func(context.Context, shop.Draft) error { mails++; return nil }
	if _, found, err := store.SendNext(t.Context(), 0, send); found || err != nil || mails != 0 {
		t.Fatalf("a waiting draft was sent: found %t, %d mails, %v", found, mails, err)
	}
	if err := store.Decide(t.Context(), draft, "admin@shop.example", true); err != nil {
		t.Fatal(err)
	}
	store.SendNext(t.Context(), 0, send)
	store.SendNext(t.Context(), 0, send)
	drafts, _ = store.Drafts(t.Context(), "sent")
	if mails != 1 || len(drafts) != 1 || *drafts[0].DecidedBy != "admin@shop.example" || drafts[0].DecidedAt == nil {
		t.Errorf("%d mails, drafts %+v", mails, drafts)
	}
	if err := store.Decide(t.Context(), draft, "admin@shop.example", true); !errors.Is(err, shop.ErrNotAllowed) {
		t.Errorf("approving a sent draft: %v", err)
	}
	if err := store.Receive(t.Context(), draft); err != nil {
		t.Error(err)
	}
	var stock int
	db.QueryRow(t.Context(), `SELECT stock FROM books WHERE id = $1`, book).Scan(&stock)
	if stock != 12 {
		t.Errorf("stock %d after 10 copies arrived, want 12", stock)
	}
}

func TestThreeRetriesThenAPerson(t *testing.T) {
	store, db := shoptest.New(t)
	book := withSupplier(t, db, 3)
	store.PlaceOrder(t.Context(), "lina@shop.example", "key-00001", []shop.Item{{BookID: book, Quantity: 1}})
	store.WriteDrafts(t.Context())
	drafts, _ := store.Drafts(t.Context(), "waiting")
	store.Decide(t.Context(), drafts[0].ID, "admin@shop.example", true)

	broken := errors.New("connection refused")
	tries := 0
	for range 10 {
		_, found, err := store.SendNext(t.Context(), 0, func(context.Context, shop.Draft) error { tries++; return broken })
		if err != nil {
			t.Fatal(err)
		}
		if !found {
			break
		}
	}
	failed, _ := store.Drafts(t.Context(), "failed")
	if tries != 1+shop.MaxRetries || len(failed) != 1 || *failed[0].LastError != broken.Error() {
		t.Errorf("%d tries, failed list %+v", tries, failed)
	}

	// The wait grows, so a second call right after a failure finds nothing to do.
	store.Decide(t.Context(), drafts[0].ID, "admin@shop.example", true)
	store.SendNext(t.Context(), time.Minute, func(context.Context, shop.Draft) error { return broken })
	if _, found, _ := store.SendNext(t.Context(), time.Minute, func(context.Context, shop.Draft) error { return nil }); found {
		t.Error("tried again without waiting")
	}
}
