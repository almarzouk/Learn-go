// Package assistant answers questions of customers from the catalogue and from their own orders.
package assistant

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"strings"
	"unicode"

	"raff/internal/shop"
)

// NoSource is the whole answer when no tool found anything. The code decides this, not the model.
const NoSource = "لا أجد جواباً عن هذا في فهرس المتجر ولا في طلباتك. لإلغاء طلب أو تعديله راسل خدمة العملاء."

const rules = `أنت مساعد متجر الكتب «رفّ». أجب بالعربية في جملة أو جملتين.
- استعمل الأداة المناسبة قبل كل جواب، ولا تجب من معرفتك.
- search_books: عن الكتب والمؤلفين والأسعار والمخزون. أي اسم لا تعرفه قد يكون عنوان كتاب، فابحث عنه قبل أن تقول إنك لا تعرفه. مثلاً: «بكم صوت الطاحونة؟» تبحث فيه عن: صوت الطاحونة.
- إن سأل عن كتابين فابحث عن كل واحد وحده.
- order_status: عن طلب للعميل. إن لم يذكر رقم الطلب فاسأله عنه.
- لا تقل إلا ما في نتائج الأدوات. إن لم يكن الجواب فيها، فقل إنك لا تعرف.
- لا تستطيع أن تلغي طلباً ولا أن تعيد مالاً.`

const reminder = "لم تستعمل أداة. قد يكون في السؤال عنوان كتاب، فابحث عنه بالأداة search_books. وإن لم يكن السؤال عن المتجر فاكتب: لا أعرف."

// maxSteps ends a model that calls tools again and again.
const maxSteps = 4

// Event is one step that the caller may show: a call of a tool or a piece of the text.
type Event struct {
	Kind string // "tool" or "text"; the web side adds "done" and "error"
	Data any
}

type Source struct {
	Kind string `json:"kind"`
	ID   int64  `json:"id"`
}

// Catalogue is all that the assistant can touch. It has no way to write.
type Catalogue interface {
	FindBooks(ctx context.Context, words []string, limit int) ([]shop.Book, error)
	Order(ctx context.Context, email string, id int64) (shop.Order, error)
	Book(ctx context.Context, id int64) (shop.Book, error)
}

type Assistant struct {
	Model Model
	Shop  Catalogue
}

type Answer struct {
	Text    string   `json:"-"`
	Calls   []string `json:"-"` // for the evaluation: what the model asked for
	Sources []Source `json:"sources"`
	Refused bool     `json:"refused"`
}

// Answer handles one question of one customer. The email comes from the session.
func (a *Assistant) Answer(ctx context.Context, email, question string, out func(Event)) (Answer, error) {
	messages := []Message{{Role: "system", Content: rules}, {Role: "user", Content: question}}
	answer := Answer{Sources: []Source{}} // an empty list in the JSON, never null
	reminded := false
	for range maxSteps {
		// Text goes out only when a tool has found something before it.
		message, err := a.Model.Next(ctx, messages, specs, func(piece string) {
			if len(answer.Sources) > 0 {
				answer.Text += piece
				out(Event{"text", piece})
			}
		})
		if err != nil {
			return answer, err
		}
		if len(message.ToolCalls) == 0 {
			if len(answer.Sources) > 0 {
				return answer, nil
			}
			if len(answer.Calls) > 0 || reminded {
				break
			}
			// It answered without looking. One reminder, because small models often forget.
			reminded = true
			messages = append(messages, message, Message{Role: "user", Content: reminder})
			continue
		}
		messages = append(messages, message)
		for _, call := range message.ToolCalls {
			out(Event{"tool", call.Function.Name})
			answer.Calls = append(answer.Calls, call.Function.Name+call.Function.Arguments)
			result, sources, err := a.run(ctx, email, call)
			if err != nil {
				return answer, err
			}
			answer.Sources = append(answer.Sources, sources...)
			messages = append(messages, Message{Role: "tool", ToolCallID: call.ID, Content: result})
		}
	}
	answer.Text, answer.Refused = NoSource, true
	out(Event{"text", NoSource})
	return answer, nil
}

var specs = []ToolSpec{
	{"search_books", "Finds books of the shop by words of the title or by the name of the author. Gives price and stock.",
		json.RawMessage(`{"type":"object","properties":{"words":{"type":"string","description":"one to four words, in Arabic"}},"required":["words"]}`)},
	{"order_status", "Gives the state and the books of an order of this customer.",
		json.RawMessage(`{"type":"object","properties":{"order_id":{"type":"integer"}},"required":["order_id"]}`)},
}

// run checks the input of a call like the input of a stranger, because the model wrote it.
// A result that starts with "error" goes back to the model. An error value stops the answer.
func (a *Assistant) run(ctx context.Context, email string, call ToolCall) (string, []Source, error) {
	switch call.Function.Name {
	case "search_books":
		var in struct {
			Words string `json:"words"`
		}
		if json.Unmarshal([]byte(call.Function.Arguments), &in) != nil {
			return "error: words must be text", nil, nil
		}
		words := strings.FieldsFunc(in.Words, func(r rune) bool { return !unicode.IsLetter(r) && !unicode.IsDigit(r) })
		if len(words) == 0 {
			return "error: words must have at least one word", nil, nil
		}
		books, err := a.Shop.FindBooks(ctx, words[:min(len(words), 6)], 5)
		if err != nil {
			return "", nil, err
		}
		if len(books) == 0 {
			return "no book found", nil, nil
		}
		var text strings.Builder
		var sources []Source
		for _, b := range books {
			fmt.Fprintf(&text, "book %d: %s، تأليف %s، السعر %s دينار، المخزون %d\n", b.ID, b.Title, b.Author, b.Price, b.Stock)
			sources = append(sources, Source{"book", b.ID})
		}
		return text.String(), sources, nil

	case "order_status":
		var in struct {
			OrderID int64 `json:"order_id"`
		}
		if json.Unmarshal([]byte(call.Function.Arguments), &in) != nil || in.OrderID < 1 {
			return "error: order_id must be a positive number", nil, nil
		}
		// The email is not an input of the tool. The model cannot ask for another customer.
		order, err := a.Shop.Order(ctx, email, in.OrderID)
		if errors.Is(err, shop.ErrNotFound) {
			return fmt.Sprintf("this customer has no order %d", in.OrderID), nil, nil
		}
		if err != nil {
			return "", nil, err
		}
		var text strings.Builder
		fmt.Fprintf(&text, "order %d: %s، المجموع %s دينار، بتاريخ %s\n", order.ID, states[order.Status], order.Total, order.CreatedAt.Format("2006-01-02"))
		for _, item := range order.Items {
			book, err := a.Shop.Book(ctx, item.BookID)
			if err != nil {
				return "", nil, err
			}
			fmt.Fprintf(&text, "- %d × %s\n", item.Quantity, book.Title)
		}
		return text.String(), []Source{{"order", order.ID}}, nil
	}
	return "error: there is no such tool", nil, nil
}

var states = map[string]string{
	"new": "جديد، لم يُدفع بعد", "approved": "تمت الموافقة عليه", "paid": "مدفوع، وننتظر شحنه",
	"shipped": "شُحن", "cancelled": "ملغى",
}
