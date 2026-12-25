package web

import (
	"errors"
	"fmt"
	"net/http"

	"raff/internal/shop"
)

func (s *Server) placeOrder(w http.ResponseWriter, r *http.Request, who shop.Caller) {
	key := r.Header.Get("Idempotency-Key")
	if len(key) < 8 || len(key) > 100 {
		fail(w, http.StatusBadRequest, "no-key", "send an Idempotency-Key of 8 to 100 characters")
		return
	}
	var in struct {
		Items []struct {
			BookID   int64 `json:"book_id"`
			Quantity int   `json:"quantity"`
		} `json:"items"`
	}
	if !read(w, r, &in) {
		return
	}
	var wrong []fieldError
	if len(in.Items) < 1 || len(in.Items) > 50 {
		wrong = append(wrong, fieldError{"items", "from 1 to 50 books"})
	}
	seen := map[int64]bool{}
	var items []shop.Item
	for i, item := range in.Items {
		field := fmt.Sprintf("items[%d]", i)
		if item.Quantity < 1 || item.Quantity > 100 {
			wrong = append(wrong, fieldError{field + ".quantity", "from 1 to 100"})
		}
		if seen[item.BookID] {
			wrong = append(wrong, fieldError{field + ".book_id", "the same book is in the order twice"})
		}
		seen[item.BookID] = true
		items = append(items, shop.Item{BookID: item.BookID, Quantity: item.Quantity})
	}
	if len(wrong) > 0 {
		fail(w, http.StatusUnprocessableEntity, "invalid-order", "some fields are wrong", wrong...)
		return
	}

	order, replayed, err := s.Shop.PlaceOrder(r.Context(), who.Email, key, items)
	var gone shop.OutOfStock
	var unknown shop.UnknownBook
	switch {
	case errors.As(err, &gone):
		fail(w, http.StatusConflict, "out-of-stock", err.Error())
	case errors.As(err, &unknown), errors.Is(err, shop.ErrKeyReused):
		fail(w, http.StatusUnprocessableEntity, "invalid-order", err.Error())
	case err != nil:
		s.broken(w, r, err)
	default:
		if replayed {
			w.Header().Set("Idempotency-Replayed", "true")
		} else {
			for _, item := range items {
				s.Cache.Forget(r.Context(), item.BookID)
			}
		}
		w.Header().Set("Location", fmt.Sprintf("/orders/%d", order.ID))
		send(w, http.StatusCreated, order)
	}
}

func (s *Server) getOrder(w http.ResponseWriter, r *http.Request, who shop.Caller) {
	id, ok := number(w, r)
	if !ok {
		return
	}
	order, err := s.Shop.Order(r.Context(), who.Email, id)
	if errors.Is(err, shop.ErrNotFound) {
		// The same answer for "does not exist" and "is not yours".
		fail(w, http.StatusNotFound, "not-found", fmt.Sprintf("you have no order %d", id))
		return
	}
	if err != nil {
		s.broken(w, r, err)
		return
	}
	w.Header().Set("Cache-Control", "no-store")
	send(w, http.StatusOK, order)
}
