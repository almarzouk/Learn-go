package shop

import (
	"bytes"
	"cmp"
	"context"
	"crypto/sha256"
	"errors"
	"fmt"
	"slices"
	"time"

	"github.com/jackc/pgx/v5"
)

type Item struct {
	BookID   int64  `json:"book_id"`
	Quantity int    `json:"quantity"`
	Price    string `json:"price"`
}

type Order struct {
	ID        int64     `json:"id"`
	Status    string    `json:"status"`
	Total     string    `json:"total"`
	CreatedAt time.Time `json:"created_at"`
	Items     []Item    `json:"items"`
}

// PlaceOrder takes the copies and writes the order in one transaction.
// A second call with the same key returns the first order, and replayed is true.
func (s *Shop) PlaceOrder(ctx context.Context, email, key string, items []Item) (order Order, replayed bool, err error) {
	// Always lock the books in the same order, or two orders can wait for each other for ever.
	items = slices.Clone(items)
	slices.SortFunc(items, func(a, b Item) int { return cmp.Compare(a.BookID, b.BookID) })
	basket := sha256.New()
	for _, item := range items {
		fmt.Fprintf(basket, "%d x %d\n", item.BookID, item.Quantity)
	}

	tx, err := s.db.Begin(ctx)
	if err != nil {
		return Order{}, false, err
	}
	defer tx.Rollback(ctx)

	// The key goes in first. A second request with it waits here until the first one ends.
	var id int64
	err = tx.QueryRow(ctx, `
		INSERT INTO orders (email, idempotency_key, request_hash) VALUES ($1, $2, $3)
		ON CONFLICT (email, idempotency_key) DO NOTHING
		RETURNING id`, email, key, basket.Sum(nil)).Scan(&id)
	if errors.Is(err, pgx.ErrNoRows) {
		var before []byte
		err = tx.QueryRow(ctx, `SELECT id, request_hash FROM orders WHERE email = $1 AND idempotency_key = $2`,
			email, key).Scan(&id, &before)
		if err != nil {
			return Order{}, false, err
		}
		if !bytes.Equal(before, basket.Sum(nil)) {
			return Order{}, false, ErrKeyReused
		}
		order, err = readOrder(ctx, tx, email, id)
		return order, true, err
	}
	if err != nil {
		return Order{}, false, err
	}

	for _, item := range items {
		if err := takeCopies(ctx, tx, id, item); err != nil {
			return Order{}, false, err
		}
	}
	if order, err = readOrder(ctx, tx, email, id); err != nil {
		return Order{}, false, err
	}
	return order, false, tx.Commit(ctx)
}

func takeCopies(ctx context.Context, tx pgx.Tx, order int64, item Item) error {
	var low bool
	err := tx.QueryRow(ctx, `
		UPDATE books SET stock = stock - $2, version = version + 1
		WHERE id = $1 AND stock >= $2
		RETURNING stock < reorder_level`, item.BookID, item.Quantity).Scan(&low)
	if errors.Is(err, pgx.ErrNoRows) {
		var known bool
		if err := tx.QueryRow(ctx, `SELECT EXISTS (SELECT FROM books WHERE id = $1)`, item.BookID).Scan(&known); err != nil {
			return err
		}
		if !known {
			return UnknownBook{item.BookID}
		}
		return OutOfStock{item.BookID}
	}
	if err != nil {
		return err
	}
	// The price is copied: an order keeps the price of its day.
	_, err = tx.Exec(ctx, `
		INSERT INTO order_items (order_id, book_id, quantity, price)
		SELECT $1, id, $3, price FROM books WHERE id = $2`, order, item.BookID, item.Quantity)
	if err == nil && low {
		_, err = tx.Exec(ctx, `INSERT INTO restock_events (book_id) VALUES ($1)`, item.BookID)
	}
	return err
}

// Order returns an order of this customer. An order of somebody else is "not found".
func (s *Shop) Order(ctx context.Context, email string, id int64) (Order, error) {
	return readOrder(ctx, s.db, email, id)
}

type querier interface {
	Query(ctx context.Context, sql string, args ...any) (pgx.Rows, error)
	QueryRow(ctx context.Context, sql string, args ...any) pgx.Row
}

func readOrder(ctx context.Context, db querier, email string, id int64) (Order, error) {
	var o Order
	err := db.QueryRow(ctx, `
		SELECT id, status, created_at,
		       (SELECT coalesce(sum(quantity * price), 0)::text FROM order_items WHERE order_id = orders.id)
		FROM orders WHERE id = $1 AND email = $2`, id, email).Scan(&o.ID, &o.Status, &o.CreatedAt, &o.Total)
	if errors.Is(err, pgx.ErrNoRows) {
		return Order{}, ErrNotFound
	}
	if err != nil {
		return Order{}, err
	}
	rows, err := db.Query(ctx, `SELECT book_id, quantity, price::text FROM order_items WHERE order_id = $1 ORDER BY book_id`, id)
	if err != nil {
		return Order{}, err
	}
	o.Items, err = pgx.CollectRows(rows, pgx.RowToStructByPos[Item])
	return o, err
}
