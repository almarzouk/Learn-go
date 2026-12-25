package shop

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"errors"

	"github.com/jackc/pgx/v5"
)

type Caller struct {
	Email string
	Role  string
}

// NewToken makes a random token. It is shown once: the database has only its hash.
func (s *Shop) NewToken(ctx context.Context, email, role string) (string, error) {
	token := rand.Text()
	hash := sha256.Sum256([]byte(token))
	_, err := s.db.Exec(ctx, `INSERT INTO tokens (token_hash, email, role) VALUES ($1, $2, $3)`, hash[:], email, role)
	return token, err
}

// Caller returns the owner of a token that has not expired.
func (s *Shop) Caller(ctx context.Context, token string) (Caller, error) {
	hash := sha256.Sum256([]byte(token))
	var c Caller
	err := s.db.QueryRow(ctx, `SELECT email, role FROM tokens WHERE token_hash = $1 AND expires_at > now()`,
		hash[:]).Scan(&c.Email, &c.Role)
	if errors.Is(err, pgx.ErrNoRows) {
		return Caller{}, ErrNotFound
	}
	return c, err
}
