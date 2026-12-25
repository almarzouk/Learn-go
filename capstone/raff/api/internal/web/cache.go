package web

import (
	"context"
	"encoding/json"
	"fmt"
	"time"

	"github.com/redis/go-redis/v9"
	"golang.org/x/sync/singleflight"

	"raff/internal/shop"
)

// Cache keeps single books in Redis. When Redis is away, the shop goes on without it.
type Cache struct {
	redis *redis.Client
	keep  time.Duration
	once  singleflight.Group
}

func NewCache(url string, keep time.Duration) (*Cache, error) {
	options, err := redis.ParseURL(url)
	if err != nil {
		return nil, err
	}
	options.DialTimeout, options.ReadTimeout, options.WriteTimeout = 100*time.Millisecond, 100*time.Millisecond, 100*time.Millisecond
	options.MaxRetries = -1
	return &Cache{redis: redis.NewClient(options), keep: keep}, nil
}

func (c *Cache) Book(ctx context.Context, id int64, load func(context.Context, int64) (shop.Book, error)) (shop.Book, error) {
	if c == nil {
		return load(ctx, id)
	}
	key := fmt.Sprintf("book:%d", id)
	var book shop.Book
	if data, err := c.redis.Get(ctx, key).Bytes(); err == nil && json.Unmarshal(data, &book) == nil {
		cacheReads.WithLabelValues("hit").Inc()
		return book, nil
	}
	cacheReads.WithLabelValues("miss").Inc()
	// A popular book that just expired is loaded once, however many people ask for it.
	value, err, _ := c.once.Do(key, func() (any, error) {
		ctx := context.WithoutCancel(ctx) // one visitor who leaves must not break the others
		book, err := load(ctx, id)
		if err == nil {
			data, _ := json.Marshal(book)
			c.redis.Set(ctx, key, data, c.keep)
		}
		return book, err
	})
	return value.(shop.Book), err
}

// Forget removes a book after its stock changed. If Redis misses this, the entry still ends after c.keep.
func (c *Cache) Forget(ctx context.Context, id int64) {
	if c != nil {
		c.redis.Del(context.WithoutCancel(ctx), fmt.Sprintf("book:%d", id))
	}
}
