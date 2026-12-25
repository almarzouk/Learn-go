package shop

import (
	"context"
	"fmt"
)

// The people, the titles and the numbers are invented. ISBNs that start with 9799 belong to nobody today.
var demoBooks = []struct {
	title, author, price string
	stock                int
}{
	{"البحر في الشتاء", "لينا حداد", "7.50", 12},
	{"البحر لا يعود", "سامر نجم", "6.00", 1},
	{"بيت على التل", "هدى الخطيب", "8.25", 5},
	{"بيت من ورق", "سامر نجم", "5.75", 9},
	{"تاريخ القهوة", "ماهر عيسى", "11.00", 4},
	{"حديقة الجد", "رنا صالح", "4.50", 20},
	{"خبز الصباح", "هدى الخطيب", "9.90", 7},
	{"خرائط المدينة القديمة", "ماهر عيسى", "14.00", 3},
	{"دفتر المطر", "لينا حداد", "6.75", 0},
	{"رسائل إلى الجنوب", "عمر زيدان", "7.00", 8},
	{"صوت الطاحونة", "عمر زيدان", "5.50", 6},
	{"علم النجوم للمبتدئين", "نادر حمدان", "13.50", 10},
	{"قطار الساعة السابعة", "سامر نجم", "8.00", 15},
	{"مطبخ الجدة", "رنا صالح", "12.25", 11},
	{"مقدمة في الخوارزميات", "نادر حمدان", "18.00", 6},
	{"نافذة على الميناء", "لينا حداد", "7.25", 2},
}

// DemoOrders are found again by their keys, because their numbers depend on the database.
var DemoOrders = []struct {
	Email, Key, Title string
	Quantity          int
	Status            string
}{
	{"lina@shop.example", "demo-lina-1", "البحر في الشتاء", 1, "shipped"},
	{"lina@shop.example", "demo-lina-2", "مطبخ الجدة", 2, "paid"},
	{"omar@shop.example", "demo-omar-1", "تاريخ القهوة", 1, "new"},
}

// Seed adds the demo data. Running it again changes nothing.
func (s *Shop) Seed(ctx context.Context) error {
	var supplier int64
	err := s.db.QueryRow(ctx, `
		INSERT INTO suppliers (name, email) VALUES ('مكتبة المورّد', 'orders@supplier.example')
		ON CONFLICT (name) DO UPDATE SET email = excluded.email RETURNING id`).Scan(&supplier)
	if err != nil {
		return err
	}
	for i, b := range demoBooks {
		_, err := s.db.Exec(ctx, `
			INSERT INTO books (isbn, title, author, price, stock, supplier_id) VALUES ($1, $2, $3, $4, $5, $6)
			ON CONFLICT (isbn) DO NOTHING`, demoISBN(i), b.title, b.author, b.price, b.stock, supplier)
		if err != nil {
			return err
		}
	}
	for _, o := range DemoOrders {
		var book int64
		if err := s.db.QueryRow(ctx, `SELECT id FROM books WHERE title = $1 ORDER BY id LIMIT 1`, o.Title).Scan(&book); err != nil {
			return err
		}
		order, replayed, err := s.PlaceOrder(ctx, o.Email, o.Key, []Item{{BookID: book, Quantity: o.Quantity}})
		if err != nil {
			return err
		}
		if !replayed {
			if _, err := s.db.Exec(ctx, `UPDATE orders SET status = $2 WHERE id = $1`, order.ID, o.Status); err != nil {
				return err
			}
		}
	}
	return nil
}

// OrderNumber finds an order by its key.
func (s *Shop) OrderNumber(ctx context.Context, key string) (id int64, err error) {
	err = s.db.QueryRow(ctx, `SELECT id FROM orders WHERE idempotency_key = $1`, key).Scan(&id)
	return id, err
}

func demoISBN(i int) string {
	digits := fmt.Sprintf("9799%08d", i+1)
	sum := 0
	for place, d := range digits {
		weight := 1
		if place%2 == 1 {
			weight = 3
		}
		sum += int(d-'0') * weight
	}
	return fmt.Sprintf("%s%d", digits, (10-sum%10)%10)
}
