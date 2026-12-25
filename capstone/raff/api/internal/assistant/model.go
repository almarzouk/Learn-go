package assistant

import (
	"bufio"
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"strings"
	"time"
)

type Message struct {
	Role       string     `json:"role"`
	Content    string     `json:"content"`
	ToolCalls  []ToolCall `json:"tool_calls,omitempty"`
	ToolCallID string     `json:"tool_call_id,omitempty"`
}

type ToolCall struct {
	ID       string `json:"id"`
	Type     string `json:"type"`
	Function struct {
		Name      string `json:"name"`
		Arguments string `json:"arguments"`
	} `json:"function"`
}

// Model writes the next message. It gives the text to onText piece by piece while it arrives.
type Model interface {
	Next(ctx context.Context, messages []Message, tools []ToolSpec, onText func(string)) (Message, error)
}

type ToolSpec struct {
	Name        string          `json:"name"`
	Description string          `json:"description"`
	Parameters  json.RawMessage `json:"parameters"`
}

// ChatServer speaks the /v1/chat/completions format that local model servers use.
type ChatServer struct {
	URL, Name, Key string
	HTTP           *http.Client
}

func (c ChatServer) Next(ctx context.Context, messages []Message, tools []ToolSpec, onText func(string)) (Message, error) {
	ctx, cancel := context.WithTimeout(ctx, 90*time.Second)
	defer cancel()
	wrapped := make([]map[string]any, len(tools))
	for i, tool := range tools {
		wrapped[i] = map[string]any{"type": "function", "function": tool}
	}
	body, err := json.Marshal(map[string]any{
		"model": c.Name, "messages": messages, "tools": wrapped,
		"stream": true, "temperature": 0, "max_tokens": 400,
	})
	if err != nil {
		return Message{}, err
	}
	request, err := http.NewRequestWithContext(ctx, "POST", strings.TrimRight(c.URL, "/")+"/v1/chat/completions", bytes.NewReader(body))
	if err != nil {
		return Message{}, err
	}
	request.Header.Set("Content-Type", "application/json")
	if c.Key != "" {
		request.Header.Set("Authorization", "Bearer "+c.Key)
	}
	response, err := c.HTTP.Do(request)
	if err != nil {
		return Message{}, err
	}
	defer response.Body.Close()
	if response.StatusCode != http.StatusOK {
		text, _ := io.ReadAll(io.LimitReader(response.Body, 500))
		return Message{}, fmt.Errorf("the model server answered %s: %s", response.Status, text)
	}
	return readStream(response.Body, onText)
}

// readStream puts the pieces of a server-sent stream together again.
func readStream(body io.Reader, onText func(string)) (Message, error) {
	message := Message{Role: "assistant"}
	var text strings.Builder
	lines := bufio.NewScanner(body)
	lines.Buffer(nil, 1<<20)
	for lines.Scan() {
		data, ok := strings.CutPrefix(lines.Text(), "data: ")
		if !ok {
			continue
		}
		if data == "[DONE]" {
			message.Content = text.String()
			return message, nil
		}
		var piece struct {
			Choices []struct {
				Delta struct {
					Content   string `json:"content"`
					ToolCalls []struct {
						Index int `json:"index"`
						ToolCall
					} `json:"tool_calls"`
				} `json:"delta"`
			} `json:"choices"`
		}
		if err := json.Unmarshal([]byte(data), &piece); err != nil {
			return Message{}, fmt.Errorf("a broken piece from the model server: %w", err)
		}
		if len(piece.Choices) == 0 {
			continue
		}
		delta := piece.Choices[0].Delta
		if delta.Content != "" {
			text.WriteString(delta.Content)
			onText(delta.Content)
		}
		for _, part := range delta.ToolCalls {
			for len(message.ToolCalls) <= part.Index {
				message.ToolCalls = append(message.ToolCalls, ToolCall{Type: "function"})
			}
			call := &message.ToolCalls[part.Index]
			if part.ID != "" {
				call.ID = part.ID
			}
			call.Function.Name += part.Function.Name
			call.Function.Arguments += part.Function.Arguments
		}
	}
	if err := lines.Err(); err != nil {
		return Message{}, err
	}
	return Message{}, io.ErrUnexpectedEOF // the stream stopped before [DONE]
}
