// Command load reads random books for some seconds. A few books are popular and most are not,
// as in a real shop, so a cache helps here as much as it would help there.
//
//	go run ./cmd/load -workers 50 -books 100000 -seconds 8
package main

import (
	"flag"
	"fmt"
	"io"
	"maps"
	"math/rand/v2"
	"net/http"
	"slices"
	"sync"
	"time"
)

func main() {
	address := flag.String("url", "http://127.0.0.1:8080", "address of the shop")
	workers := flag.Int("workers", 50, "requests at the same time")
	books := flag.Uint64("books", 100_000, "how many books are read")
	seconds := flag.Int("seconds", 8, "how long")
	flag.Parse()

	client := &http.Client{Transport: &http.Transport{MaxIdleConnsPerHost: *workers}, Timeout: 10 * time.Second}
	end := time.Now().Add(time.Duration(*seconds) * time.Second)
	times := make([][]time.Duration, *workers)
	statuses := map[int]int{}
	var lock sync.Mutex
	var all sync.WaitGroup
	for w := range *workers {
		all.Go(func() {
			popular := rand.NewZipf(rand.New(rand.NewPCG(1, uint64(w))), 1.1, 10, *books-1)
			mine := map[int]int{}
			for time.Now().Before(end) {
				start := time.Now()
				response, err := client.Get(fmt.Sprintf("%s/books/%d", *address, popular.Uint64()+1))
				if err != nil {
					mine[0]++
					continue
				}
				io.Copy(io.Discard, response.Body)
				response.Body.Close()
				mine[response.StatusCode]++
				times[w] = append(times[w], time.Since(start))
			}
			lock.Lock()
			defer lock.Unlock()
			for status, n := range mine {
				statuses[status] += n
			}
		})
	}
	all.Wait()

	took := slices.Concat(times...)
	slices.Sort(took)
	if len(took) == 0 {
		fmt.Println("no answer from", *address)
		return
	}
	fmt.Printf("%d requests per second, p50 %.1f ms, p99 %.1f ms\n", len(took) / *seconds,
		took[len(took)/2].Seconds()*1000, took[len(took)*99/100].Seconds()*1000)
	for _, status := range slices.Sorted(maps.Keys(statuses)) {
		fmt.Printf("  status %d: %d\n", status, statuses[status])
	}
}
