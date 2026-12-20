.PHONY: dev dev-api dev-web db-up db-down doctor test test-api

db-up:
	docker compose up -d db

db-down:
	docker compose down

dev-api:
	cd apps/api && python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

dev-web:
	cd apps/web && npm run dev

doctor:
	bash scripts/doctor.sh

test-api:
	cd apps/api && python -m pytest -q

test:
	$(MAKE) test-api
