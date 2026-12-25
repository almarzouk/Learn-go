package web

import (
	"encoding/json"
	"fmt"
	"net/http"
	"strings"
	"unicode/utf8"

	"raff/internal/assistant"
	"raff/internal/shop"
)

// ask streams the answer as server-sent events: tool, text, and done at the end.
func (s *Server) ask(w http.ResponseWriter, r *http.Request, who shop.Caller) {
	if s.Assistant == nil {
		fail(w, http.StatusServiceUnavailable, "no-assistant", "MODEL_URL is not set")
		return
	}
	var in struct {
		Question string `json:"question"`
	}
	if !read(w, r, &in) {
		return
	}
	in.Question = strings.TrimSpace(in.Question)
	if in.Question == "" || utf8.RuneCountInString(in.Question) > 500 {
		fail(w, http.StatusUnprocessableEntity, "invalid-question", "some fields are wrong", fieldError{"question", "from 1 to 500 letters"})
		return
	}
	if s.tooMany(w, s.Questions, who.Email) {
		return
	}

	w.Header().Set("Content-Type", "text/event-stream")
	w.Header().Set("Cache-Control", "no-store")
	w.Header().Set("X-Accel-Buffering", "no") // nginx must not collect the pieces
	stream := http.NewResponseController(w)
	out := func(event assistant.Event) {
		data, _ := json.Marshal(event.Data)
		fmt.Fprintf(w, "event: %s\ndata: %s\n\n", event.Kind, data)
		stream.Flush()
	}
	answer, err := s.Assistant.Answer(r.Context(), who.Email, in.Question, out)
	switch {
	case err != nil:
		// The status 200 has gone out already, so the error is an event too.
		s.Log.ErrorContext(r.Context(), "assistant failed", "err", err)
		assistantAnswers.WithLabelValues("error").Inc()
		out(assistant.Event{Kind: "error", Data: "the assistant could not finish, please ask again"})
	case answer.Refused:
		assistantAnswers.WithLabelValues("refused").Inc()
		out(assistant.Event{Kind: "done", Data: answer})
	default:
		assistantAnswers.WithLabelValues("answered").Inc()
		out(assistant.Event{Kind: "done", Data: answer})
	}
}
