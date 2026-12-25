package web

import (
	"net/http"
	"strconv"
	"time"

	"github.com/prometheus/client_golang/prometheus"
	"github.com/prometheus/client_golang/prometheus/promauto"
)

var (
	requestSeconds = promauto.NewHistogramVec(prometheus.HistogramOpts{
		Name:    "raff_request_seconds",
		Help:    "Time to answer a request.",
		Buckets: []float64{.001, .0025, .005, .01, .025, .05, .1, .25, .5, 1, 2.5, 5, 10, 30},
	}, []string{"route", "status"})
	cacheReads = promauto.NewCounterVec(prometheus.CounterOpts{
		Name: "raff_cache_reads_total", Help: "Reads of the book cache.",
	}, []string{"result"})
	assistantAnswers = promauto.NewCounterVec(prometheus.CounterOpts{
		Name: "raff_assistant_answers_total", Help: "Answers of the assistant.",
	}, []string{"kind"})
)

type recorder struct {
	http.ResponseWriter
	status int
}

func (r *recorder) WriteHeader(status int) {
	if r.status == 0 {
		r.status = status
	}
	r.ResponseWriter.WriteHeader(status)
}

func (r *recorder) Write(data []byte) (int, error) {
	if r.status == 0 {
		r.status = http.StatusOK
	}
	return r.ResponseWriter.Write(data)
}

// Unwrap lets http.ResponseController reach Flush for the stream of the assistant.
func (r *recorder) Unwrap() http.ResponseWriter { return r.ResponseWriter }

// observe measures and logs each request. The label is the pattern of the route and
// never the address: an address with a number in it would make a new time series for each book.
func (s *Server) observe(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		start := time.Now()
		out := &recorder{ResponseWriter: w}
		next.ServeHTTP(out, r)
		took := time.Since(start)
		if out.status == 0 {
			out.status = http.StatusOK
		}
		route := r.Pattern
		if route == "" {
			route = "none"
		}
		requestSeconds.WithLabelValues(route, strconv.Itoa(out.status)).Observe(took.Seconds())
		if route != "GET /healthz" && route != "GET /readyz" {
			s.Log.InfoContext(r.Context(), "request", "route", route, "status", out.status, "ms", took.Milliseconds())
		}
	})
}
