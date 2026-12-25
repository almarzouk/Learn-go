// Command raff is the whole shop in one program:
//
//	raff serve              the API (default)
//	raff worker             writes restock drafts and sends the approved ones
//	raff migrate            brings the database to the newest version
//	raff seed               adds the demo books and orders
//	raff token EMAIL ROLE   makes a token for a customer or an admin
//	raff eval FILE          asks the assistant every question of the file
package main

import (
	"context"
	"errors"
	"fmt"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"strconv"
	"syscall"
	"time"

	"github.com/prometheus/client_golang/prometheus/promhttp"

	"raff/internal/assistant"
	"raff/internal/shop"
	"raff/internal/web"
)

func main() {
	log := slog.New(slog.NewJSONHandler(os.Stderr, nil))
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()
	if err := run(ctx, log, os.Args[1:]); err != nil {
		log.Error("stopped", "err", err)
		os.Exit(1)
	}
}

func run(ctx context.Context, log *slog.Logger, args []string) error {
	if len(args) == 0 {
		args = []string{"serve"}
	}
	store, err := shop.Open(ctx, setting("DATABASE_URL", "postgres://raff:raff@localhost:5432/raff"))
	if err != nil {
		return err
	}
	defer store.Close()

	switch command := args[0]; {
	case command == "serve":
		return serve(ctx, log, store)
	case command == "worker":
		return work(ctx, log, store)
	case command == "migrate":
		return store.Migrate(ctx, func(name string) { log.Info("migrated", "file", name) })
	case command == "seed":
		return store.Seed(ctx)
	case command == "token" && len(args) == 3:
		token, err := store.NewToken(ctx, args[1], args[2])
		if err == nil {
			fmt.Println(token)
		}
		return err
	case command == "eval" && len(args) == 2:
		helper := newAssistant(store)
		if helper == nil {
			return errors.New("MODEL_URL is not set")
		}
		return evaluate(ctx, store, helper, args[1])
	}
	return errors.New("usage: raff serve | worker | migrate | seed | token EMAIL ROLE | eval FILE")
}

func serve(ctx context.Context, log *slog.Logger, store *shop.Shop) error {
	server := &web.Server{
		Shop: store, Log: log, Assistant: newAssistant(store),
		Visitors:  web.NewLimiter(numberSetting("LIMIT_PER_SECOND", 20), 40),
		Questions: web.NewLimiter(numberSetting("QUESTIONS_PER_MINUTE", 6)/60, 3),
	}
	if url := os.Getenv("REDIS_URL"); url != "" {
		cache, err := web.NewCache(url, 30*time.Second)
		if err != nil {
			return err
		}
		server.Cache = cache
	}
	public := &http.Server{
		Addr: setting("ADDRESS", ":8080"), Handler: server.Handler(),
		ReadHeaderTimeout: 5 * time.Second, ReadTimeout: 10 * time.Second, IdleTimeout: 2 * time.Minute,
		// No WriteTimeout: it would cut the stream of the assistant.
	}
	// The numbers have a port of their own, which is never published.
	inside := http.NewServeMux()
	inside.Handle("GET /metrics", promhttp.Handler())
	metrics := &http.Server{Addr: setting("METRICS_ADDRESS", ":9100"), Handler: inside, ReadHeaderTimeout: 5 * time.Second}

	failed := make(chan error, 2)
	for _, s := range []*http.Server{public, metrics} {
		go func() { failed <- s.ListenAndServe() }()
	}
	log.Info("listening", "address", public.Addr)
	select {
	case err := <-failed:
		return err
	case <-ctx.Done():
	}
	// Finish the requests that are open, then go.
	ending, cancel := context.WithTimeout(context.Background(), 20*time.Second)
	defer cancel()
	log.Info("stopping")
	return errors.Join(public.Shutdown(ending), metrics.Shutdown(ending))
}

func work(ctx context.Context, log *slog.Logger, store *shop.Shop) error {
	mailer := shop.Mailer{Address: setting("SMTP_ADDRESS", "localhost:1025"), From: setting("MAIL_FROM", "shop@shop.example")}
	firstWait := time.Duration(numberSetting("RETRY_SECONDS", 60) * float64(time.Second))
	tick := time.NewTicker(2 * time.Second)
	defer tick.Stop()
	for {
		// A broken database for a minute must not end the worker: say it and try again.
		if n, err := store.WriteDrafts(ctx); err != nil {
			log.Error("drafts", "err", err)
		} else if n > 0 {
			log.Info("new drafts wait for a person", "count", n)
		}
		for {
			draft, found, err := store.SendNext(ctx, firstWait, mailer.Send)
			if err != nil {
				log.Error("send", "err", err)
			}
			if err != nil || !found {
				break
			}
			if draft.LastError != nil {
				log.Warn("mail failed", "draft", draft.ID, "attempt", draft.Attempts, "status", draft.Status, "err", *draft.LastError)
			} else {
				log.Info("mail sent", "draft", draft.ID, "attempt", draft.Attempts)
			}
		}
		select {
		case <-ctx.Done():
			return nil
		case <-tick.C:
		}
	}
}

func newAssistant(store *shop.Shop) *assistant.Assistant {
	url := os.Getenv("MODEL_URL")
	if url == "" {
		return nil
	}
	return &assistant.Assistant{
		Shop:  store,
		Model: assistant.ChatServer{URL: url, Name: setting("MODEL_NAME", "default"), Key: os.Getenv("MODEL_KEY"), HTTP: &http.Client{}},
	}
}

func setting(name, otherwise string) string {
	if value := os.Getenv(name); value != "" {
		return value
	}
	return otherwise
}

func numberSetting(name string, otherwise float64) float64 {
	if value, err := strconv.ParseFloat(os.Getenv(name), 64); err == nil && value > 0 {
		return value
	}
	return otherwise
}
