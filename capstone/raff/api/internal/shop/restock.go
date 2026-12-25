package shop

import (
	"context"
	"errors"
	"fmt"
	"time"

	"github.com/jackc/pgx/v5"
)

// MaxRetries is how often a failed mail is sent again before a person has to look at it.
const MaxRetries = 3

type Draft struct {
	ID        int64      `json:"id"`
	BookID    int64      `json:"book_id"`
	Supplier  string     `json:"supplier"`
	Email     string     `json:"email"`
	Quantity  int        `json:"quantity"`
	Body      string     `json:"body"`
	Status    string     `json:"status"`
	DecidedBy *string    `json:"decided_by"`
	DecidedAt *time.Time `json:"decided_at"`
	Attempts  int        `json:"attempts"`
	LastError *string    `json:"last_error"`
	SentAt    *time.Time `json:"sent_at"`
}

const draftQuery = `
	SELECT d.id, d.book_id, s.name, s.email, d.quantity, d.body, d.status,
	       d.decided_by, d.decided_at, d.attempts, d.last_error, d.sent_at
	FROM restock_drafts d JOIN suppliers s ON s.id = d.supplier_id `

func (s *Shop) Drafts(ctx context.Context, status string) ([]Draft, error) {
	rows, err := s.db.Query(ctx, draftQuery+`WHERE $1 = '' OR d.status = $1 ORDER BY d.id`, status)
	if err != nil {
		return nil, err
	}
	return pgx.CollectRows(rows, pgx.RowToStructByPos[Draft])
}

// WriteDrafts turns the waiting events into drafts and returns how many it wrote.
// The text comes from a template: every word in it is known, so no model is needed.
func (s *Shop) WriteDrafts(ctx context.Context) (int, error) {
	tx, err := s.db.Begin(ctx)
	if err != nil {
		return 0, err
	}
	defer tx.Rollback(ctx)
	result, err := tx.Exec(ctx, `
		WITH event AS (
		  DELETE FROM restock_events
		  WHERE id IN (SELECT id FROM restock_events ORDER BY id LIMIT 100 FOR UPDATE SKIP LOCKED)
		  RETURNING book_id
		)
		INSERT INTO restock_drafts (book_id, supplier_id, quantity, body)
		SELECT b.id, b.supplier_id, b.reorder_quantity,
		       format(E'السادة %s،\n\nنرجو تزويدنا بالكتاب التالي:\n%s، %s\nISBN: %s\nالكمية: %s\n\nمتجر رفّ',
		              s.name, b.title, b.author, b.isbn, b.reorder_quantity)
		FROM books b JOIN suppliers s ON s.id = b.supplier_id
		WHERE b.id IN (SELECT book_id FROM event)
		ON CONFLICT (book_id) WHERE status IN ('waiting', 'approved', 'sent', 'failed') DO NOTHING`)
	if err != nil {
		return 0, err
	}
	return int(result.RowsAffected()), tx.Commit(ctx)
}

// Decide records who said yes or no. A failed draft can be approved again.
func (s *Shop) Decide(ctx context.Context, id int64, person string, approve bool) error {
	status := "rejected"
	if approve {
		status = "approved"
	}
	return s.change(ctx, id, `
		UPDATE restock_drafts
		SET status = $2, decided_by = $3, decided_at = now(), attempts = 0, next_try_at = now()
		WHERE id = $1 AND status IN ('waiting', 'failed')`, id, status, person)
}

// Receive adds the copies that arrived. After it, the book can have a new draft.
func (s *Shop) Receive(ctx context.Context, id int64) error {
	return s.change(ctx, id, `
		WITH arrived AS (
		  UPDATE restock_drafts SET status = 'received' WHERE id = $1 AND status = 'sent'
		  RETURNING book_id, quantity
		)
		UPDATE books SET stock = stock + quantity, version = version + 1
		FROM arrived WHERE books.id = book_id`, id)
}

func (s *Shop) change(ctx context.Context, id int64, sql string, args ...any) error {
	result, err := s.db.Exec(ctx, sql, args...)
	if err != nil {
		return err
	}
	if result.RowsAffected() == 1 {
		return nil
	}
	var known bool
	if err := s.db.QueryRow(ctx, `SELECT EXISTS (SELECT FROM restock_drafts WHERE id = $1)`, id).Scan(&known); err != nil {
		return err
	}
	if !known {
		return ErrNotFound
	}
	return ErrNotAllowed
}

// SendNext sends one approved draft that is due. It returns false when there is none.
// The row stays locked while the mail is sent, so two workers never send the same draft.
func (s *Shop) SendNext(ctx context.Context, firstWait time.Duration, send func(context.Context, Draft) error) (Draft, bool, error) {
	tx, err := s.db.Begin(ctx)
	if err != nil {
		return Draft{}, false, err
	}
	defer tx.Rollback(ctx)
	rows, err := tx.Query(ctx, draftQuery+`
		WHERE d.status = 'approved' AND d.next_try_at <= now()
		ORDER BY d.next_try_at LIMIT 1 FOR UPDATE OF d SKIP LOCKED`)
	if err != nil {
		return Draft{}, false, err
	}
	draft, err := pgx.CollectExactlyOneRow(rows, pgx.RowToStructByPos[Draft])
	if errors.Is(err, pgx.ErrNoRows) {
		return Draft{}, false, nil
	}
	if err != nil {
		return Draft{}, false, err
	}

	failure := send(ctx, draft)
	draft.Attempts++
	if failure == nil {
		draft.Status = "sent"
		_, err = tx.Exec(ctx, `UPDATE restock_drafts SET status = 'sent', attempts = $2, last_error = NULL, sent_at = now()
			WHERE id = $1`, draft.ID, draft.Attempts)
	} else {
		if draft.Attempts > MaxRetries {
			draft.Status = "failed"
		}
		text := failure.Error()
		draft.LastError = &text
		wait := firstWait << (draft.Attempts - 1) // 1, 2, 4 times the first wait
		_, err = tx.Exec(ctx, `UPDATE restock_drafts SET status = $2, attempts = $3, last_error = $4, next_try_at = now() + $5::interval
			WHERE id = $1`, draft.ID, draft.Status, draft.Attempts, text, fmt.Sprintf("%d ms", wait.Milliseconds()))
	}
	if err != nil {
		return draft, true, err
	}
	return draft, true, tx.Commit(ctx)
}
