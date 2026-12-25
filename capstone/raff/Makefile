# The password comes from .env, the same file that compose reads.
-include .env
export TEST_DATABASE_URL ?= postgres://raff:$(DB_PASSWORD)@127.0.0.1:5432/raff
export DATABASE_URL ?= $(TEST_DATABASE_URL)

.PHONY: check db up seed eval bench backup-check

check: ## format, lint and tests of both programs; the first failure stops it
	@files=$$(gofmt -l api); if [ -n "$$files" ]; then echo "run gofmt -w on: $$files"; exit 1; fi
	cd api && go vet ./...
	cd api && go test -race ./...
	cd importer && cargo fmt --check
	cd importer && cargo clippy --all-targets --locked -- -D warnings
	cd importer && cargo test --locked --quiet

db: ## only the database, for the tests
	docker compose up -d --wait db

up: ## the whole system
	docker compose up -d --build --wait

seed: ## the demo books and orders
	docker compose run --rm api seed

eval: export DATABASE_URL = postgres://raff:$(DB_PASSWORD)@127.0.0.1:5432/raff_eval
eval: export MODEL_URL := $(or $(MODEL_URL),http://127.0.0.1:8081)
eval: ## the 20 questions, on a database that has only the demo data
	docker compose exec -T db sh -c 'createdb -U raff raff_eval 2>/dev/null || true'
	cd api && go run . migrate && go run . seed && go run . eval ../eval/questions.json

bench: ## the two ways to complete a title
	cd api && go test ./internal/suggest -run '^$$' -bench . -count 3

backup-check: ## backup, restore, compare
	./scripts/backup-check.sh
