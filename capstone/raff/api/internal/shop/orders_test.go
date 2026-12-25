package shop_test

import (
	"errors"
	"fmt"
	"sync"
	"testing"

	"raff/internal/shop"
	"raff/internal/shoptest"
)

func TestLastCopyIsSoldOnce(t *testing.T) {
	store, db := shoptest.New(t)
	book := shoptest.AddBook(t, db, "9799000000011", "آخر نسخة", 1)

	const buyers = 20
	results := make([]error, buyers)
	var all sync.WaitGroup
	for i := range buyers {
		all.Go(func() {
			_, _, results[i] = store.PlaceOrder(t.Context(), fmt.Sprintf("c%d@shop.example", i), "the-same-key", []shop.Item{{BookID: book, Quantity: 1}})
		})
	}
	all.Wait()

	sold := 0
	for _, err := range results {
		var gone shop.OutOfStock
		switch {
		case err == nil:
			sold++
		case !errors.As(err, &gone):
			t.Errorf("want OutOfStock, got %v", err)
		}
	}
	var stock, orders int
	db.QueryRow(t.Context(), `SELECT stock, (SELECT count(*) FROM orders) FROM books WHERE id = $1`, book).Scan(&stock, &orders)
	if sold != 1 || stock != 0 || orders != 1 {
		t.Errorf("sold %d, stock %d, orders %d; want 1, 0, 1", sold, stock, orders)
	}
}

func TestSameKeyGivesTheSameOrder(t *testing.T) {
	store, db := shoptest.New(t)
	book := shoptest.AddBook(t, db, "9799000000011", "كتاب", 10)
	basket := []shop.Item{{BookID: book, Quantity: 2}}

	// The button is pressed ten times at the same moment.
	numbers := make([]int64, 10)
	fresh := make([]bool, 10)
	var all sync.WaitGroup
	for i := range numbers {
		all.Go(func() {
			order, replayed, err := store.PlaceOrder(t.Context(), "lina@shop.example", "one-key-1", basket)
			if err != nil {
				t.Error(err)
			}
			numbers[i], fresh[i] = order.ID, !replayed
		})
	}
	all.Wait()
	news := 0
	for i := range numbers {
		if numbers[i] != numbers[0] {
			t.Errorf("got orders %v, want one number", numbers)
			break
		}
		if fresh[i] {
			news++
		}
	}
	var stock int
	db.QueryRow(t.Context(), `SELECT stock FROM books WHERE id = $1`, book).Scan(&stock)
	if news != 1 || stock != 8 {
		t.Errorf("new orders %d, stock %d; want 1 and 8", news, stock)
	}

	_, _, err := store.PlaceOrder(t.Context(), "lina@shop.example", "one-key-1", []shop.Item{{BookID: book, Quantity: 3}})
	if !errors.Is(err, shop.ErrKeyReused) {
		t.Errorf("another basket with the same key: got %v", err)
	}
	other, replayed, err := store.PlaceOrder(t.Context(), "omar@shop.example", "one-key-1", basket)
	if err != nil || replayed || other.ID == numbers[0] {
		t.Errorf("the key of another customer gave order %d, replayed %t, %v", other.ID, replayed, err)
	}
}

func TestOrderIsAllOrNothing(t *testing.T) {
	store, db := shoptest.New(t)
	many := shoptest.AddBook(t, db, "9799000000011", "كثير", 10)
	none := shoptest.AddBook(t, db, "9799000000028", "نفد", 0)
	_, _, err := store.PlaceOrder(t.Context(), "lina@shop.example", "key-00001", []shop.Item{{BookID: many, Quantity: 1}, {BookID: none, Quantity: 1}})
	if want := (shop.OutOfStock{BookID: none}); err != want {
		t.Fatalf("got %v, want %v", err, want)
	}
	var stock int
	db.QueryRow(t.Context(), `SELECT stock FROM books WHERE id = $1`, many).Scan(&stock)
	if stock != 10 {
		t.Errorf("the first book lost copies: %d", stock)
	}
	// The key is free again, because its order was never kept.
	if _, _, err := store.PlaceOrder(t.Context(), "lina@shop.example", "key-00001", []shop.Item{{BookID: many, Quantity: 1}}); err != nil {
		t.Error(err)
	}
}

// Two customers take the same two books in opposite orders. Without sorting this is a deadlock.
func TestOppositeBasketsDoNotLock(t *testing.T) {
	store, db := shoptest.New(t)
	a := shoptest.AddBook(t, db, "9799000000011", "أ", 1000)
	b := shoptest.AddBook(t, db, "9799000000028", "ب", 1000)
	var all sync.WaitGroup
	for i := range 40 {
		basket := []shop.Item{{BookID: a, Quantity: 1}, {BookID: b, Quantity: 1}}
		if i%2 == 1 {
			basket[0], basket[1] = basket[1], basket[0]
		}
		all.Go(func() {
			if _, _, err := store.PlaceOrder(t.Context(), "lina@shop.example", fmt.Sprintf("key-%05d", i), basket); err != nil {
				t.Error(err)
			}
		})
	}
	all.Wait()
}
