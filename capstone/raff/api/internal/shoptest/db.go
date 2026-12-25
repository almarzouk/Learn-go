// Package shoptest gives each test a real PostgreSQL database of its own.
package shoptest

import (
	"context"
	"crypto/rand"
	"net/url"
	"os"
	"strings"
	"testing"

	"github.com/jackc/pgx/v5"

	"raff/internal/shop"
)

// New creates an empty database, runs the migrations, and drops it after the test.
func New(t testing.TB) (*shop.Shop, *pgx.Conn) {
	t.Helper()
	server := os.Getenv("TEST_DATABASE_URL")
	if server == "" {
		if os.Getenv("CI") != "" {
			t.Fatal("TEST_DATABASE_URL is not set: in CI these tests must run")
		}
		t.Skip("TEST_DATABASE_URL is not set: run `make db` first")
	}
	ctx := context.Background()
	admin, err := pgx.Connect(ctx, server)
	if err != nil {
		t.Fatal(err)
	}
	name := "test_" + strings.ToLower(rand.Text()[:12])
	if _, err := admin.Exec(ctx, `CREATE DATABASE `+name); err != nil {
		t.Fatal(err)
	}
	address, _ := url.Parse(server)
	address.Path = name
	store, err := shop.Open(ctx, address.String())
	if err != nil {
		t.Fatal(err)
	}
	conn, err := pgx.Connect(ctx, address.String())
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() {
		conn.Close(ctx)
		store.Close()
		if _, err := admin.Exec(ctx, `DROP DATABASE `+name); err != nil {
			t.Error(err)
		}
		admin.Close(ctx)
	})
	if err := store.Migrate(ctx, func(string) {}); err != nil {
		t.Fatal(err)
	}
	return store, conn
}

// AddBook adds a book with this many copies and returns its number.
func AddBook(t testing.TB, conn *pgx.Conn, isbn, title string, stock int) (id int64) {
	t.Helper()
	err := conn.QueryRow(t.Context(), `INSERT INTO books (isbn, title, author, price, stock)
		VALUES ($1, $2, 'كاتب', 7.50, $3) RETURNING id`, isbn, title, stock).Scan(&id)
	if err != nil {
		t.Fatal(err)
	}
	return id
}
