.PHONY: up down migrate-up migrate-down test run

up:
	docker compose up -d

down:
	docker compose down

migrate-up:
	@echo "Running database migrations..."
	@for file in db/migrations/*.up.sql; do \
		echo "Executing $$file..."; \
		PGPASSWORD=postgrespassword psql -h localhost -U postgres -d workorder_db -f $$file || true; \
	done

migrate-down:
	@echo "Reverting database migrations..."
	@for file in db/migrations/*.down.sql; do \
		echo "Executing $$file..."; \
		PGPASSWORD=postgrespassword psql -h localhost -U postgres -d workorder_db -f $$file || true; \
	done

test:
	go test -v -cover ./...

run-api:
	go run cmd/api/main.go

run-consumer:
	go run cmd/consumers/main.go
