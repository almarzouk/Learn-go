package web

import (
	"encoding/base64"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"regexp"
	"strconv"
	"strings"
	"unicode/utf8"

	"raff/internal/shop"
)

type bookPage struct {
	Books []shop.Book `json:"books"`
	Next  string      `json:"next_cursor,omitempty"`
}

func (s *Server) listBooks(w http.ResponseWriter, r *http.Request) {
	query := r.URL.Query()
	limit := 20
	if text := query.Get("limit"); text != "" {
		n, err := strconv.Atoi(text)
		if err != nil || n < 1 || n > 100 {
			fail(w, http.StatusBadRequest, "bad-limit", "limit is a number from 1 to 100")
			return
		}
		limit = n
	}
	var after shop.Cursor
	if text := query.Get("cursor"); text != "" {
		data, err := base64.RawURLEncoding.DecodeString(text)
		if err != nil || json.Unmarshal(data, &after) != nil || after.ID < 1 {
			fail(w, http.StatusBadRequest, "bad-cursor", "use the next_cursor of the page before, unchanged")
			return
		}
	}
	prefix := query.Get("q")
	if len(prefix) > 200 || !utf8.ValidString(prefix) || strings.ContainsRune(prefix+after.Title, 0) {
		fail(w, http.StatusBadRequest, "bad-query", "q is at most 200 bytes of UTF-8 text")
		return
	}

	// One more than the page: if it comes back, there is a next page.
	books, err := s.Shop.Books(r.Context(), prefix, after, limit+1)
	if err != nil {
		s.broken(w, r, err)
		return
	}
	page := bookPage{Books: books}
	if len(books) > limit {
		page.Books = books[:limit]
		last := page.Books[limit-1]
		data, _ := json.Marshal(shop.Cursor{Title: last.Title, ID: last.ID})
		page.Next = base64.RawURLEncoding.EncodeToString(data)
	}
	send(w, http.StatusOK, page)
}

func (s *Server) getBook(w http.ResponseWriter, r *http.Request) {
	id, ok := number(w, r)
	if !ok {
		return
	}
	book, err := s.Cache.Book(r.Context(), id, s.Shop.Book)
	if errors.Is(err, shop.ErrNotFound) {
		fail(w, http.StatusNotFound, "not-found", fmt.Sprintf("there is no book %d", id))
		return
	}
	if err != nil {
		s.broken(w, r, err)
		return
	}
	tag := fmt.Sprintf(`"%d-%d"`, book.ID, book.Version)
	w.Header().Set("ETag", tag)
	w.Header().Set("Cache-Control", "no-cache") // keep it, but ask us before using it
	if matches(r.Header.Get("If-None-Match"), tag) {
		w.WriteHeader(http.StatusNotModified)
		return
	}
	send(w, http.StatusOK, book)
}

func matches(header, tag string) bool {
	for one := range strings.SplitSeq(header, ",") {
		one = strings.TrimSpace(one)
		if one == "*" || strings.TrimPrefix(one, "W/") == tag {
			return true
		}
	}
	return false
}

var priceShape = regexp.MustCompile(`^[0-9]{1,8}(\.[0-9]{1,2})?$`)

func (s *Server) addBook(w http.ResponseWriter, r *http.Request, _ shop.Caller) {
	var in struct {
		ISBN   string `json:"isbn"`
		Title  string `json:"title"`
		Author string `json:"author"`
		Price  string `json:"price"`
		Stock  int    `json:"stock"`
	}
	if !read(w, r, &in) {
		return
	}
	in.Title, in.Author = strings.TrimSpace(in.Title), strings.TrimSpace(in.Author)
	var wrong []fieldError
	check := func(ok bool, field, message string) {
		if !ok {
			wrong = append(wrong, fieldError{field, message})
		}
	}
	check(goodISBN(in.ISBN), "isbn", "13 digits with a correct last digit")
	check(goodText(in.Title), "title", "between 1 and 300 letters")
	check(goodText(in.Author), "author", "between 1 and 300 letters")
	check(priceShape.MatchString(in.Price), "price", `text such as "7.50"`)
	check(in.Stock >= 0 && in.Stock <= 1_000_000, "stock", "from 0 to 1000000")
	if len(wrong) > 0 {
		fail(w, http.StatusUnprocessableEntity, "invalid-book", "some fields are wrong", wrong...)
		return
	}
	book, err := s.Shop.AddBook(r.Context(), shop.Book{ISBN: in.ISBN, Title: in.Title, Author: in.Author, Price: in.Price, Stock: in.Stock})
	if errors.Is(err, shop.ErrDuplicateISBN) {
		fail(w, http.StatusConflict, "duplicate-isbn", err.Error())
		return
	}
	if err != nil {
		s.broken(w, r, err)
		return
	}
	w.Header().Set("Location", fmt.Sprintf("/books/%d", book.ID))
	send(w, http.StatusCreated, book)
}

func goodText(text string) bool {
	return text != "" && utf8.RuneCountInString(text) <= 300 && !strings.ContainsRune(text, 0)
}

func goodISBN(isbn string) bool {
	if len(isbn) != 13 {
		return false
	}
	sum := 0
	for i := range 13 {
		digit := int(isbn[i]) - '0'
		if digit < 0 || digit > 9 {
			return false
		}
		sum += digit * (1 + i%2*2) // 1, 3, 1, 3, ...
	}
	return sum%10 == 0
}
