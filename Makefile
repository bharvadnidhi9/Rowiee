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

types:
	cd apps/api && python -c "import json,urllib.request; json.dump(json.load(urllib.request.urlopen('http://127.0.0.1:8000/openapi.json')), open('apps/web/src/lib/api/openapi.json','w'))" ; cd apps/web && npx openapi-typescript src/lib/api/openapi.json -o src/lib/api/schema.d.ts

test:
	$(MAKE) test-api
	cd apps/web && npm run test

