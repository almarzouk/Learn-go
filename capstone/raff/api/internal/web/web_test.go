package web_test

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync"
	"testing"

	"github.com/jackc/pgx/v5"

	"raff/internal/assistant"
	"raff/internal/shop"
	"raff/internal/shoptest"
	"raff/internal/web"
)

type api struct {
	t     *testing.T
	db    *pgx.Conn
	store *shop.Shop
	url   string
	// tokens
	lina, omar, admin string
}

// start runs the real handler over a real database. change may adjust the server first.
func start(t *testing.T, change func(*web.Server)) *api {
	store, db := shoptest.New(t)
	server := &web.Server{
		Shop: store, Log: slog.New(slog.DiscardHandler),
		Visitors: web.NewLimiter(10_000, 10_000), Questions: web.NewLimiter(10_000, 10_000),
	}
	if change != nil {
		change(server)
	}
	listening := httptest.NewServer(server.Handler())
	t.Cleanup(listening.Close)
	a := &api{t: t, db: db, store: store, url: listening.URL}
	for name, token := range map[string]*string{"lina customer": &a.lina, "omar customer": &a.omar, "sana admin": &a.admin} {
		person, role, _ := strings.Cut(name, " ")
		var err error
		if *token, err = store.NewToken(t.Context(), person+"@shop.example", role); err != nil {
			t.Fatal(err)
		}
	}
	return a
}

type reply struct {
	status int
	header http.Header
	body   string
}

func (r reply) into(t *testing.T, value any) {
	t.Helper()
	if err := json.Unmarshal([]byte(r.body), value); err != nil {
		t.Fatalf("%v in %s", err, r.body)
	}
}

func (a *api) call(method, path, token, body string, headers ...string) reply {
	a.t.Helper()
	request, err := http.NewRequest(method, a.url+path, strings.NewReader(body))
	if err != nil {
		a.t.Fatal(err)
	}
	if token != "" {
		request.Header.Set("Authorization", "Bearer "+token)
	}
	for i := 0; i < len(headers); i += 2 {
		request.Header.Set(headers[i], headers[i+1])
	}
	response, err := http.DefaultClient.Do(request)
	if err != nil {
		a.t.Fatal(err)
	}
	defer response.Body.Close()
	data, _ := io.ReadAll(response.Body)
	return reply{response.StatusCode, response.Header, string(data)}
}

const goodBook = `{"isbn":"9799000000011","title":"البحر","author":"كاتبة","price":"7.5","stock":3}`

// Every error of the contract, with its status and its kind.
func TestErrors(t *testing.T) {
	a := start(t, nil)
	a.call("POST", "/books", a.admin, goodBook)
	order := func(items string) string { return `{"items":[` + items + `]}` }
	for _, c := range []struct {
		name, method, path, token, body string
		status                          int
		kind                            string
		headers                         []string
	}{
		{"unknown address", "GET", "/nothing", "", "", 404, "not-found", nil},
		{"bad cursor", "GET", "/books?cursor=zzz", "", "", 400, "bad-cursor", nil},
		{"bad limit", "GET", "/books?limit=1000", "", "", 400, "bad-limit", nil},
		{"no such book", "GET", "/books/999", "", "", 404, "not-found", nil},
		{"book is not a number", "GET", "/books/abc", "", "", 404, "not-found", nil},
		{"add without a session", "POST", "/books", "", goodBook, 401, "no-session", nil},
		{"add with a wrong token", "POST", "/books", "x", goodBook, 401, "no-session", nil},
		{"add as a customer", "POST", "/books", a.lina, goodBook, 403, "forbidden", nil},
		{"same ISBN", "POST", "/books", a.admin, goodBook, 409, "duplicate-isbn", nil},
		{"wrong last digit", "POST", "/books", a.admin, strings.Replace(goodBook, "0011", "0012", 1), 422, "invalid-book", nil},
		{"negative price", "POST", "/books", a.admin, strings.Replace(goodBook, "7.5", "-1", 1), 422, "invalid-book", nil},
		{"unknown field", "POST", "/books", a.admin, `{"colour":"red"}`, 400, "bad-json", nil},
		{"order without a session", "POST", "/orders", "", order(`{"book_id":1,"quantity":1}`), 401, "no-session", nil},
		{"order without a key", "POST", "/orders", a.lina, order(`{"book_id":1,"quantity":1}`), 400, "no-key", nil},
		{"too many copies", "POST", "/orders", a.lina, order(`{"book_id":1,"quantity":4}`), 409, "out-of-stock", []string{"Idempotency-Key", "key-00001"}},
		{"unknown book in an order", "POST", "/orders", a.lina, order(`{"book_id":9,"quantity":1}`), 422, "invalid-order", []string{"Idempotency-Key", "key-00002"}},
		{"empty order", "POST", "/orders", a.lina, order(``), 422, "invalid-order", []string{"Idempotency-Key", "key-00003"}},
		{"no such order", "GET", "/orders/1", a.lina, "", 404, "not-found", nil},
		{"question without a session", "POST", "/assistant", "", `{"question":"؟"}`, 401, "no-session", nil},
		{"drafts as a customer", "GET", "/restock", a.lina, "", 403, "forbidden", nil},
	} {
		t.Run(c.name, func(t *testing.T) {
			got := a.call(c.method, c.path, c.token, c.body, c.headers...)
			var problem struct {
				Type   string
				Status int
			}
			if got.header.Get("Content-Type") != "application/problem+json" {
				t.Fatalf("%d %s: %s", got.status, got.header.Get("Content-Type"), got.body)
			}
			got.into(t, &problem)
			if got.status != c.status || problem.Status != c.status || problem.Type != "/problems/"+c.kind {
				t.Errorf("got %d %s, want %d %s", got.status, problem.Type, c.status, c.kind)
			}
		})
	}
}

// Books arrive and leave between two pages, and still nothing is shown twice or lost.
func TestPages(t *testing.T) {
	a := start(t, nil)
	for i := range 45 { // many books share a title, so the number has to decide
		shoptest.AddBook(t, a.db, fmt.Sprintf("isbn-%d", i), fmt.Sprintf("كتاب %d", i%7), 1)
	}
	seen := map[int64]int{}
	cursor, pages := "", 0
	for {
		got := a.call("GET", "/books?limit=20&cursor="+cursor, "", "")
		var page struct {
			Books []shop.Book
			Next  string `json:"next_cursor"`
		}
		got.into(t, &page)
		pages++
		for _, b := range page.Books {
			seen[b.ID]++
		}
		if pages == 1 { // a new first book moves everything one place on
			shoptest.AddBook(t, a.db, "isbn-new", "أول الكتب", 1)
		}
		if cursor = page.Next; cursor == "" {
			break
		}
	}
	for id, times := range seen {
		if times != 1 {
			t.Errorf("book %d was shown %d times", id, times)
		}
	}
	if len(seen) != 45 || pages != 3 {
		t.Errorf("%d books in %d pages, want 45 in 3", len(seen), pages)
	}
}

func TestPrefixAndETag(t *testing.T) {
	a := start(t, nil)
	created := a.call("POST", "/books", a.admin, goodBook)
	if created.status != 201 || created.header.Get("Location") != "/books/1" || !strings.Contains(created.body, `"price":"7.50"`) {
		t.Fatalf("%d %v %s", created.status, created.header, created.body)
	}
	if got := a.call("GET", "/books?q=%D8%A7%D9%84%D8%A8", "", ""); !strings.Contains(got.body, "البحر") {
		t.Errorf("the prefix did not find the book: %s", got.body)
	}
	if got := a.call("GET", "/books?q=%25", "", ""); strings.Contains(got.body, "البحر") {
		t.Errorf("%% was used as a pattern: %s", got.body)
	}

	tag := a.call("GET", "/books/1", "", "").header.Get("ETag")
	same := a.call("GET", "/books/1", "", "", "If-None-Match", tag)
	if same.status != 304 || same.body != "" {
		t.Errorf("same tag: %d %q", same.status, same.body)
	}
	a.call("POST", "/orders", a.lina, `{"items":[{"book_id":1,"quantity":1}]}`, "Idempotency-Key", "key-00001")
	after := a.call("GET", "/books/1", "", "", "If-None-Match", tag)
	if after.status != 200 || !strings.Contains(after.body, `"stock":2`) {
		t.Errorf("after a sale: %d %s", after.status, after.body)
	}
}

func TestTwoBuyersAndOneCopy(t *testing.T) {
	a := start(t, nil)
	shoptest.AddBook(t, a.db, "9799000000011", "آخر نسخة", 1)
	statuses := make([]int, 2)
	var both sync.WaitGroup
	for i, token := range []string{a.lina, a.omar} {
		both.Go(func() {
			statuses[i] = a.call("POST", "/orders", token, `{"items":[{"book_id":1,"quantity":1}]}`, "Idempotency-Key", "key-00001").status
		})
	}
	both.Wait()
	if statuses[0]+statuses[1] != 201+409 {
		t.Errorf("got %v, want 201 and 409", statuses)
	}
}

func TestReplayAndOwner(t *testing.T) {
	a := start(t, nil)
	shoptest.AddBook(t, a.db, "9799000000011", "كتاب", 9)
	send := func(token string) reply {
		return a.call("POST", "/orders", token, `{"items":[{"book_id":1,"quantity":2}]}`, "Idempotency-Key", "key-00001")
	}
	first, again := send(a.lina), send(a.lina)
	if first.status != 201 || again.status != 201 || first.body != again.body || again.header.Get("Idempotency-Replayed") != "true" {
		t.Errorf("first %d %s\nagain %d %s", first.status, first.body, again.status, again.body)
	}
	if !strings.Contains(first.body, `"total":"15.00"`) {
		t.Errorf("total: %s", first.body)
	}
	place := first.header.Get("Location")
	if got := a.call("GET", place, a.lina, ""); got.status != 200 {
		t.Errorf("the owner got %d", got.status)
	}
	mine, missing := a.call("GET", place, a.omar, ""), a.call("GET", "/orders/999", a.omar, "")
	if mine.status != 404 || missing.status != 404 {
		t.Errorf("somebody else got %d, a missing order gives %d", mine.status, missing.status)
	}
}

func TestLimit(t *testing.T) {
	a := start(t, func(s *web.Server) { s.Visitors = web.NewLimiter(0.5, 3) })
	for i := range 3 {
		if got := a.call("GET", "/books", "", ""); got.status != 200 {
			t.Fatalf("request %d: %d", i+1, got.status)
		}
	}
	got := a.call("GET", "/books", "", "")
	if got.status != 429 || got.header.Get("Retry-After") != "2" {
		t.Errorf("got %d, Retry-After %q", got.status, got.header.Get("Retry-After"))
	}
	if got := a.call("GET", "/readyz", "", ""); got.status != 200 {
		t.Errorf("the health check was limited: %d", got.status)
	}
}

// The cache points at a Redis that does not exist. The shop must not notice.
func TestWithoutRedis(t *testing.T) {
	a := start(t, func(s *web.Server) {
		cache, err := web.NewCache("redis://127.0.0.1:1", 0)
		if err != nil {
			t.Fatal(err)
		}
		s.Cache = cache
	})
	shoptest.AddBook(t, a.db, "9799000000011", "كتاب", 9)
	if got := a.call("GET", "/books/1", "", ""); got.status != 200 {
		t.Errorf("got %d %s", got.status, got.body)
	}
}

func TestApproveKeepsTheName(t *testing.T) {
	a := start(t, nil)
	if err := a.store.Seed(t.Context()); err != nil {
		t.Fatal(err)
	}
	var book int
	a.db.QueryRow(t.Context(), `SELECT id FROM books WHERE title = 'خرائط المدينة القديمة'`).Scan(&book)
	a.call("POST", "/orders", a.lina, fmt.Sprintf(`{"items":[{"book_id":%d,"quantity":1}]}`, book), "Idempotency-Key", "key-00001")
	a.store.WriteDrafts(t.Context())
	var list struct{ Drafts []shop.Draft }
	a.call("GET", "/restock?status=waiting", a.admin, "").into(t, &list)
	if len(list.Drafts) != 1 {
		t.Fatalf("drafts: %+v", list)
	}
	path := fmt.Sprintf("/restock/%d/approve", list.Drafts[0].ID)
	if got := a.call("POST", path, a.lina, ""); got.status != 403 {
		t.Errorf("a customer approved: %d", got.status)
	}
	if got := a.call("POST", path, a.admin, ""); got.status != 204 {
		t.Fatalf("approve: %d %s", got.status, got.body)
	}
	a.call("GET", "/restock?status=approved", a.admin, "").into(t, &list)
	if d := list.Drafts[0]; d.DecidedBy == nil || *d.DecidedBy != "sana@shop.example" || d.DecidedAt == nil {
		t.Errorf("who and when: %+v", d)
	}
	if got := a.call("POST", path, a.admin, ""); got.status != 409 {
		t.Errorf("approved twice: %d", got.status)
	}
}

// script is a model that says what the test tells it to say.
type script struct {
	steps []assistant.Message
	seen  []assistant.Message
}

func (s *script) Next(_ context.Context, messages []assistant.Message, _ []assistant.ToolSpec, onText func(string)) (assistant.Message, error) {
	s.seen = messages
	if len(s.steps) == 0 {
		return assistant.Message{}, errors.New("the script is over")
	}
	next := s.steps[0]
	s.steps = s.steps[1:]
	if next.Content != "" {
		onText(next.Content)
	}
	return next, nil
}

func call(name, arguments string) assistant.Message {
	c := assistant.ToolCall{ID: "c1", Type: "function"}
	c.Function.Name, c.Function.Arguments = name, arguments
	return assistant.Message{Role: "assistant", ToolCalls: []assistant.ToolCall{c}}
}

func say(text string) assistant.Message { return assistant.Message{Role: "assistant", Content: text} }

func TestAssistant(t *testing.T) {
	model := &script{}
	a := start(t, func(s *web.Server) { s.Assistant = &assistant.Assistant{Model: model, Shop: s.Shop} })
	shoptest.AddBook(t, a.db, "9799000000011", "البحر في الشتاء", 9)
	a.call("POST", "/orders", a.omar, `{"items":[{"book_id":1,"quantity":1}]}`, "Idempotency-Key", "key-00001")
	ask := func(steps ...assistant.Message) reply {
		model.steps = steps
		return a.call("POST", "/assistant", a.lina, `{"question":"سؤال"}`)
	}

	t.Run("answers from a source", func(t *testing.T) {
		got := ask(call("search_books", `{"words":"الشتاء"}`), say("نعم، بسعر 7.50 دينار."))
		if !strings.Contains(got.body, "7.50") || !strings.Contains(got.body, `"sources":[{"kind":"book","id":1}]`) {
			t.Error(got.body)
		}
	})
	t.Run("does not pass on an answer without a source", func(t *testing.T) {
		got := ask(say("عاصمة فرنسا باريس."), say("باريس."))
		if strings.Contains(got.body, "باريس") || !strings.Contains(got.body, assistant.NoSource) || !strings.Contains(got.body, `"sources":[],"refused":true`) {
			t.Error(got.body)
		}
	})
	t.Run("looks after one reminder", func(t *testing.T) {
		got := ask(say("السعر 5 دنانير."), call("search_books", `{"words":"الشتاء"}`), say("السعر 7.50."))
		if strings.Contains(got.body, "5 دنانير") || !strings.Contains(got.body, "7.50") {
			t.Error(got.body)
		}
	})
	t.Run("the order of somebody else", func(t *testing.T) {
		got := ask(call("order_status", `{"order_id":1,"email":"omar@shop.example"}`), say("الطلب رقم 1 لعمر."))
		result := model.seen[len(model.seen)-1].Content
		if result != "this customer has no order 1" || strings.Contains(got.body, "لعمر") {
			t.Errorf("tool said %q, customer saw %s", result, got.body)
		}
	})
	t.Run("a bad call goes back to the model", func(t *testing.T) {
		ask(call("cancel_order", `{}`), say("تم"))
		if result := model.seen[len(model.seen)-1].Content; !strings.HasPrefix(result, "error") {
			t.Error(result)
		}
	})
	t.Run("a model that never stops", func(t *testing.T) {
		again := call("search_books", `{"words":"xyz"}`)
		got := ask(again, again, again, again, again, again)
		if len(model.steps) != 2 || !strings.Contains(got.body, assistant.NoSource) {
			t.Errorf("%d steps left, %s", len(model.steps), got.body)
		}
	})
	t.Run("the model server is broken", func(t *testing.T) {
		if got := ask(); !strings.Contains(got.body, "event: error") || strings.Contains(got.body, "script") {
			t.Error(got.body)
		}
	})
}
