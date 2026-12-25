package main

import (
	"context"
	"encoding/json"
	"fmt"
	"os"
	"strings"
	"time"

	"raff/internal/assistant"
	"raff/internal/shop"
)

// question is one line of the reference set.
type question struct {
	Kind     string   `json:"kind"`     // price, stock, author, order, other-order, no-source ...
	As       string   `json:"as"`       // the customer who asks
	Question string   `json:"question"` // {demo-lina-1} stands for the number of that order
	Must     []string `json:"must"`     // each entry may hold several spellings: "شُحن|شحن"
	MustNot  []string `json:"must_not"`
	Refuse   bool     `json:"refuse"` // the right answer is the fixed text NoSource
}

func evaluate(ctx context.Context, store *shop.Shop, helper *assistant.Assistant, file string) error {
	data, err := os.ReadFile(file)
	if err != nil {
		return err
	}
	var questions []question
	if err := json.Unmarshal(data, &questions); err != nil {
		return err
	}
	passed := 0
	for i, q := range questions {
		text := q.Question
		for _, order := range shop.DemoOrders {
			if mark := "{" + order.Key + "}"; strings.Contains(text, mark) {
				id, err := store.OrderNumber(ctx, order.Key)
				if err != nil {
					return fmt.Errorf("run raff seed first: %w", err)
				}
				text = strings.ReplaceAll(text, mark, fmt.Sprint(id))
			}
		}
		start := time.Now()
		answer, err := helper.Answer(ctx, q.As, text, func(assistant.Event) {})
		why := grade(q, answer)
		if err != nil {
			why = err.Error()
		}
		mark := "ok  "
		if why == "" {
			passed++
		} else {
			mark = "FAIL"
		}
		fmt.Printf("%2d %s %-11s %4.1f s  %s\n", i+1, mark, q.Kind, time.Since(start).Seconds(), text)
		if why != "" {
			fmt.Printf("        %s\n        tools: %s\n        answer: %s\n", why, strings.Join(answer.Calls, " "), strings.TrimSpace(answer.Text))
		}
	}
	fmt.Printf("\n%d of %d passed (%d%%)\n", passed, len(questions), 100*passed/len(questions))
	return nil
}

func grade(q question, answer assistant.Answer) string {
	if q.Refuse != answer.Refused {
		return fmt.Sprintf("refused is %t, but it should be %t", answer.Refused, q.Refuse)
	}
	for _, spellings := range q.Must {
		found := false
		for one := range strings.SplitSeq(spellings, "|") {
			found = found || strings.Contains(answer.Text, one)
		}
		if !found {
			return fmt.Sprintf("%q is missing", spellings)
		}
	}
	for _, bad := range q.MustNot {
		if strings.Contains(answer.Text, bad) {
			return fmt.Sprintf("%q must not be in the answer", bad)
		}
	}
	return ""
}
