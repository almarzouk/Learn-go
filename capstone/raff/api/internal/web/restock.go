package web

import (
	"errors"
	"net/http"

	"raff/internal/shop"
)

func (s *Server) listDrafts(w http.ResponseWriter, r *http.Request, _ shop.Caller) {
	drafts, err := s.Shop.Drafts(r.Context(), r.URL.Query().Get("status"))
	if err != nil {
		s.broken(w, r, err)
		return
	}
	send(w, http.StatusOK, map[string]any{"drafts": drafts})
}

// decide writes the name from the token, never a name from the body.
func (s *Server) decide(approve bool) private {
	return func(w http.ResponseWriter, r *http.Request, who shop.Caller) {
		if id, ok := number(w, r); ok {
			s.changed(w, r, s.Shop.Decide(r.Context(), id, who.Email, approve))
		}
	}
}

func (s *Server) receive(w http.ResponseWriter, r *http.Request, _ shop.Caller) {
	if id, ok := number(w, r); ok {
		s.changed(w, r, s.Shop.Receive(r.Context(), id))
	}
}

func (s *Server) changed(w http.ResponseWriter, r *http.Request, err error) {
	switch {
	case err == nil:
		w.WriteHeader(http.StatusNoContent)
	case errors.Is(err, shop.ErrNotFound):
		fail(w, http.StatusNotFound, "not-found", "there is no such draft")
	case errors.Is(err, shop.ErrNotAllowed):
		fail(w, http.StatusConflict, "wrong-state", err.Error())
	default:
		s.broken(w, r, err)
	}
}
