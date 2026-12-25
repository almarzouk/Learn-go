// Package suggest is the solution that we measured and did not choose:
// a tree of prefixes in memory. See docs/search.md for the numbers.
package suggest

import (
	"slices"
	"strings"
)

type node struct {
	next map[rune]*node
	ends []string // the titles that end here
}

type Trie struct{ root node }

func (t *Trie) Add(title string) {
	at := &t.root
	for _, r := range strings.ToLower(title) {
		if at.next == nil {
			at.next = map[rune]*node{}
		}
		if at.next[r] == nil {
			at.next[r] = &node{}
		}
		at = at.next[r]
	}
	at.ends = append(at.ends, title)
}

// Find returns up to limit titles that start with prefix, in alphabetical order.
func (t *Trie) Find(prefix string, limit int) []string {
	at := &t.root
	for _, r := range strings.ToLower(prefix) {
		if at = at.next[r]; at == nil {
			return nil
		}
	}
	var found []string
	var walk func(*node)
	walk = func(n *node) {
		for _, title := range n.ends {
			if len(found) < limit {
				found = append(found, title)
			}
		}
		letters := make([]rune, 0, len(n.next))
		for r := range n.next {
			letters = append(letters, r)
		}
		slices.Sort(letters)
		for _, r := range letters {
			if len(found) == limit {
				return
			}
			walk(n.next[r])
		}
	}
	walk(at)
	return found
}
