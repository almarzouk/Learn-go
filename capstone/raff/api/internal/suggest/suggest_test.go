package suggest_test

import (
	"fmt"
	"math/rand/v2"
	"runtime"
	"slices"
	"strings"
	"testing"

	"github.com/jackc/pgx/v5"

	"raff/internal/shop"
	"raff/internal/shoptest"
	"raff/internal/suggest"
)

const titles = 100_000

var words = strings.Fields(`البحر بيت تاريخ حديقة خبز خرائط دفتر رسائل صوت علم قطار مطبخ مقدمة نافذة
	الشتاء الجد الصباح المدينة المطر الجنوب الطاحونة النجوم الساعة الميناء ليل نهر جبل طريق شجرة قمر`)

func title(random *rand.Rand, i int) string {
	pick := func() string { return words[random.IntN(len(words))] }
	return fmt.Sprintf("%s %s %s %d", pick(), pick(), pick(), i)
}

func TestFind(t *testing.T) {
	var tree suggest.Trie
	for _, one := range []string{"بيت من ورق", "البحر", "بيت على التل", "بيت"} {
		tree.Add(one)
	}
	if got, want := tree.Find("بيت", 2), []string{"بيت", "بيت على التل"}; !slices.Equal(got, want) {
		t.Errorf("got %q, want %q", got, want)
	}
	if got := tree.Find("قمر", 5); got != nil {
		t.Errorf("got %q for an unknown prefix", got)
	}
}

func BenchmarkTrie(b *testing.B) {
	random := rand.New(rand.NewPCG(1, 2))
	var before, after runtime.MemStats
	runtime.GC()
	runtime.ReadMemStats(&before)
	var tree suggest.Trie
	for i := range titles {
		tree.Add(title(random, i))
	}
	runtime.GC()
	runtime.ReadMemStats(&after)
	i := 0
	for b.Loop() {
		if len(tree.Find(prefix(i), 10)) == 0 {
			b.Fatal("nothing found")
		}
		i++
	}
	b.ReportMetric(float64(after.HeapAlloc-before.HeapAlloc)/(1<<20), "MB")
}

func BenchmarkIndex(b *testing.B) {
	store, db := shoptest.New(b)
	random := rand.New(rand.NewPCG(1, 2))
	rows := make([][]any, titles)
	for i := range rows {
		rows[i] = []any{fmt.Sprint(i), title(random, i), "كاتب", 7}
	}
	_, err := db.CopyFrom(b.Context(), pgx.Identifier{"books"}, []string{"isbn", "title", "author", "price"}, pgx.CopyFromRows(rows))
	if err != nil {
		b.Fatal(err)
	}
	db.Exec(b.Context(), `ANALYZE books`)
	i := 0
	for b.Loop() {
		books, err := store.Books(b.Context(), prefix(i), shop.Cursor{}, 10)
		if err != nil || len(books) == 0 {
			b.Fatal(books, err)
		}
		i++
	}
	var size float64
	db.QueryRow(b.Context(), `SELECT pg_relation_size('books_title_order') / 1048576.0`).Scan(&size)
	b.ReportMetric(size, "MB")
}

// prefix is what a visitor has typed: one word and the start of the next one.
func prefix(i int) string {
	return words[i%len(words)] + " " + string([]rune(words[(i*7+3)%len(words)])[:2])
}

// The plan must use the index for the condition and for the order, with no sorting.
func TestPlanUsesTheIndex(t *testing.T) {
	_, db := shoptest.New(t)
	if _, err := db.Exec(t.Context(), `INSERT INTO books (isbn, title, author, price)
		SELECT i, md5(i::text), 'x', 1 FROM generate_series(1, 20000) AS i`); err != nil {
		t.Fatal(err)
	}
	db.Exec(t.Context(), `ANALYZE books`)
	rows, err := db.Query(t.Context(), `EXPLAIN (ANALYZE, TIMING off, SUMMARY off) `+shop.BooksQuery, "ab", "", 0, 10)
	if err != nil {
		t.Fatal(err)
	}
	lines, err := pgx.CollectRows(rows, pgx.RowTo[string])
	plan := strings.Join(lines, "\n")
	if err != nil || !strings.Contains(plan, "Index Scan using books_title_order") || strings.Contains(plan, "Sort") {
		t.Errorf("%v\n%s", err, plan)
	}
	// Ten rows need a handful of pages. Hundreds mean that the scan started in the wrong place.
	var pages int
	_, after, _ := strings.Cut(plan, "Buffers: shared hit=")
	if fmt.Sscan(after, &pages); pages == 0 || pages > 30 {
		t.Errorf("read %d pages\n%s", pages, plan)
	}
	t.Log("\n" + plan)
}
