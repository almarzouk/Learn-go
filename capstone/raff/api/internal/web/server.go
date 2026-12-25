// Package web is the HTTP side of the shop: routes, sessions, limits and errors.
package web

import (
	"context"
	"errors"
	"log/slog"
	"net"
	"net/http"
	"strconv"
	"strings"
	"time"

	"raff/internal/assistant"
	"raff/internal/shop"
)

type Server struct {
	Shop      *shop.Shop
	Cache     *Cache               // may be nil: then every read goes to the database
	Assistant *assistant.Assistant // may be nil: then /assistant answers 503
	Log       *slog.Logger
	Visitors  *Limiter // by address, for every route
	Questions *Limiter // by customer, for the assistant
}

func (s *Server) Handler() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /books", s.listBooks)
	mux.HandleFunc("GET /books/{id}", s.getBook)
	mux.HandleFunc("POST /books", s.as("admin", s.addBook))
	mux.HandleFunc("POST /orders", s.as("customer", s.placeOrder))
	mux.HandleFunc("GET /orders/{id}", s.as("customer", s.getOrder))
	mux.HandleFunc("POST /assistant", s.as("customer", s.ask))

	mux.HandleFunc("GET /restock", s.as("admin", s.listDrafts))
	mux.HandleFunc("POST /restock/{id}/approve", s.as("admin", s.decide(true)))
	mux.HandleFunc("POST /restock/{id}/reject", s.as("admin", s.decide(false)))
	mux.HandleFunc("POST /restock/{id}/receive", s.as("admin", s.receive))

	mux.HandleFunc("GET /healthz", func(w http.ResponseWriter, r *http.Request) { w.Write([]byte("ok\n")) })
	mux.HandleFunc("GET /readyz", func(w http.ResponseWriter, r *http.Request) {
		ctx, cancel := context.WithTimeout(r.Context(), time.Second)
		defer cancel()
		if err := s.Shop.Ping(ctx); err != nil {
			fail(w, http.StatusServiceUnavailable, "not-ready", "the database does not answer")
			return
		}
		w.Write([]byte("ready\n"))
	})
	mux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		fail(w, http.StatusNotFound, "not-found", "there is no such address")
	})
	return s.observe(s.limitVisitors(mux))
}

type private func(w http.ResponseWriter, r *http.Request, who shop.Caller)

// as lets a request in only with a valid token. An admin may do what a customer does.
func (s *Server) as(role string, next private) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		token, ok := strings.CutPrefix(r.Header.Get("Authorization"), "Bearer ")
		if !ok {
			w.Header().Set("WWW-Authenticate", "Bearer")
			fail(w, http.StatusUnauthorized, "no-session", "send Authorization: Bearer <token>")
			return
		}
		who, err := s.Shop.Caller(r.Context(), token)
		if errors.Is(err, shop.ErrNotFound) {
			w.Header().Set("WWW-Authenticate", `Bearer error="invalid_token"`)
			fail(w, http.StatusUnauthorized, "no-session", "the token is unknown or has expired")
			return
		}
		if err != nil {
			s.broken(w, r, err)
			return
		}
		if role == "admin" && who.Role != "admin" {
			fail(w, http.StatusForbidden, "forbidden", "only an admin may do this")
			return
		}
		next(w, r, who)
	}
}

func (s *Server) limitVisitors(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		// A busy shop must not look like a sick one to whoever checks its health.
		if r.URL.Path == "/healthz" || r.URL.Path == "/readyz" {
			next.ServeHTTP(w, r)
			return
		}
		// Behind a proxy this is the address of the proxy: see "Behind a proxy" in the README.
		host, _, err := net.SplitHostPort(r.RemoteAddr)
		if err != nil {
			host = r.RemoteAddr
		}
		if s.tooMany(w, s.Visitors, host) {
			return
		}
		next.ServeHTTP(w, r)
	})
}

func (s *Server) tooMany(w http.ResponseWriter, limit *Limiter, key string) bool {
	wait, ok := limit.Allow(key)
	if ok {
		return false
	}
	w.Header().Set("Retry-After", strconv.Itoa(int(wait.Seconds())+1))
	fail(w, http.StatusTooManyRequests, "too-many-requests", "wait for the time in Retry-After")
	return true
}

// broken logs the real reason and tells the client only that it was us.
func (s *Server) broken(w http.ResponseWriter, r *http.Request, err error) {
	if r.Context().Err() != nil {
		return // the client has gone
	}
	s.Log.ErrorContext(r.Context(), "request failed", "route", r.Pattern, "err", err)
	fail(w, http.StatusInternalServerError, "internal", "something broke on our side")
}

func number(w http.ResponseWriter, r *http.Request) (int64, bool) {
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil || id < 1 {
		fail(w, http.StatusNotFound, "not-found", "the number in the address must be a positive integer")
		return 0, false
	}
	return id, true
}
