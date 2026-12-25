// Package shop holds the rules of the shop and all of its SQL.
package shop

import (
	"context"
	"errors"
	"fmt"
	"io/fs"

	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgxpool"

	"raff/migrations"
)

var (
	ErrNotFound      = errors.New("not found")
	ErrDuplicateISBN = errors.New("a book with this ISBN exists")
	ErrKeyReused     = errors.New("this key was used for another basket")
	ErrNotAllowed    = errors.New("the draft is not in a state that allows this")
)

// OutOfStock says which book stopped the order.
type OutOfStock struct{ BookID int64 }

func (e OutOfStock) Error() string { return fmt.Sprintf("not enough copies of book %d", e.BookID) }

// UnknownBook says which book of the order does not exist.
type UnknownBook struct{ BookID int64 }

func (e UnknownBook) Error() string { return fmt.Sprintf("there is no book %d", e.BookID) }

type Shop struct{ db *pgxpool.Pool }

func Open(ctx context.Context, url string) (*Shop, error) {
	db, err := pgxpool.New(ctx, url)
	if err != nil {
		return nil, err
	}
	return &Shop{db: db}, nil
}

func (s *Shop) Close()                         { s.db.Close() }
func (s *Shop) Ping(ctx context.Context) error { return s.db.Ping(ctx) }

// Migrate runs the files that this database has not seen, in the order of their names.
// Each file and its line in schema_migrations are one transaction.
func (s *Shop) Migrate(ctx context.Context, report func(name string)) error {
	names, err := fs.Glob(migrations.Files, "*.sql")
	if err != nil {
		return err
	}
	conn, err := s.db.Acquire(ctx)
	if err != nil {
		return err
	}
	defer conn.Release()
	// Two copies of the program may start together: the second one waits here.
	if _, err := conn.Exec(ctx, `SELECT pg_advisory_lock(812705)`); err != nil {
		return err
	}
	defer conn.Exec(context.WithoutCancel(ctx), `SELECT pg_advisory_unlock(812705)`)
	if _, err := conn.Exec(ctx, `CREATE TABLE IF NOT EXISTS schema_migrations (
		name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())`); err != nil {
		return err
	}
	for _, name := range names {
		var done bool
		err := conn.QueryRow(ctx, `SELECT EXISTS (SELECT FROM schema_migrations WHERE name = $1)`, name).Scan(&done)
		if err != nil {
			return err
		}
		if done {
			continue
		}
		text, err := migrations.Files.ReadFile(name)
		if err != nil {
			return err
		}
		tx, err := conn.Begin(ctx)
		if err != nil {
			return err
		}
		if _, err = tx.Exec(ctx, string(text)); err == nil {
			_, err = tx.Exec(ctx, `INSERT INTO schema_migrations (name) VALUES ($1)`, name)
		}
		if err == nil {
			err = tx.Commit(ctx)
		}
		if err != nil {
			tx.Rollback(ctx)
			return fmt.Errorf("migration %s: %w", name, err)
		}
		report(name)
	}
	return nil
}

// violates reports whether err came from the constraint with this name.
func violates(err error, constraint string) bool {
	var pg *pgconn.PgError
	return errors.As(err, &pg) && pg.ConstraintName == constraint
}
