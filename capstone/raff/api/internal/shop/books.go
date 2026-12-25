package shop

import (
	"context"
	"errors"
	"strings"

	"github.com/jackc/pgx/v5"
)

// Book is one title. The price is text with two decimals: money never becomes a float.
type Book struct {
	ID      int64  `json:"id"`
	ISBN    string `json:"isbn"`
	Title   string `json:"title"`
	Author  string `json:"author"`
	Price   string `json:"price"`
	Stock   int    `json:"stock"`
	Version int    `json:"version"`
}

const bookColumns = `id, isbn, title, author, price::text, stock, version`

// Cursor is the last book of the page before: its title and its number.
type Cursor struct {
	Title string `json:"t"`
	ID    int64  `json:"i"`
}

// BooksQuery is a range on the index and not a LIKE, so it uses the index with any plan.
// The scan starts at one point: the prefix or the cursor, whichever comes later. With two
// separate conditions PostgreSQL started at the cursor and read all the titles up to the prefix.
const BooksQuery = `
	SELECT ` + bookColumns + `
	FROM books
	WHERE (lower(title) COLLATE "C", id) > (greatest(lower($1) COLLATE "C", lower($2) COLLATE "C"), $3)
	  AND lower(title) COLLATE "C" < lower($1) || chr(1114111)
	ORDER BY lower(title) COLLATE "C", id
	LIMIT $4`

// Books returns the books whose title starts with prefix, after the cursor.
func (s *Shop) Books(ctx context.Context, prefix string, after Cursor, limit int) ([]Book, error) {
	rows, err := s.db.Query(ctx, BooksQuery, prefix, after.Title, after.ID, limit)
	if err != nil {
		return nil, err
	}
	return pgx.CollectRows(rows, pgx.RowToStructByPos[Book])
}

func (s *Shop) Book(ctx context.Context, id int64) (Book, error) {
	rows, err := s.db.Query(ctx, `SELECT `+bookColumns+` FROM books WHERE id = $1`, id)
	if err != nil {
		return Book{}, err
	}
	book, err := pgx.CollectExactlyOneRow(rows, pgx.RowToStructByPos[Book])
	if errors.Is(err, pgx.ErrNoRows) {
		return Book{}, ErrNotFound
	}
	return book, err
}

func (s *Shop) AddBook(ctx context.Context, b Book) (Book, error) {
	rows, err := s.db.Query(ctx, `
		INSERT INTO books (isbn, title, author, price, stock)
		VALUES ($1, $2, $3, $4, $5)
		RETURNING `+bookColumns, b.ISBN, b.Title, b.Author, b.Price, b.Stock)
	if err != nil {
		return Book{}, err
	}
	book, err := pgx.CollectExactlyOneRow(rows, pgx.RowToStructByPos[Book])
	if violates(err, "books_isbn_key") {
		return Book{}, ErrDuplicateISBN
	}
	return book, err
}

// FindBooks looks for any of the words in the title and the author, best match first.
// In Arabic the article is a part of the word, so "خوارزميات" must also find "الخوارزميات".
func (s *Shop) FindBooks(ctx context.Context, words []string, limit int) ([]Book, error) {
	for _, word := range words {
		if bare, ok := strings.CutPrefix(word, "ال"); ok && len(bare) > 4 {
			words = append(words, bare)
		} else {
			words = append(words, "ال"+word)
		}
	}
	rows, err := s.db.Query(ctx, `
		WITH wanted AS (
		  SELECT string_agg(quote_literal(word) || ':*', ' | ')::tsquery AS query
		  FROM unnest($1::text[]) AS word
		)
		SELECT `+bookColumns+`
		FROM books, wanted
		WHERE to_tsvector('simple', title || ' ' || author) @@ query
		ORDER BY ts_rank(to_tsvector('simple', title || ' ' || author), query) DESC, id
		LIMIT $2`, words, limit)
	if err != nil {
		return nil, err
	}
	return pgx.CollectRows(rows, pgx.RowToStructByPos[Book])
}
