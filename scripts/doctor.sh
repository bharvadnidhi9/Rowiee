#!/usr/bin/env bash
set -u
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PASS=0; FAIL=0
check() { local name="$1"; shift; if "$@" >/tmp/rowiee_doctor_out.txt 2>&1; then echo "PASS  $name"; PASS=$((PASS+1)); else echo "FAIL  $name"; sed -n '1,3p' /tmp/rowiee_doctor_out.txt; FAIL=$((FAIL+1)); fi; }

check "docker running" docker info
check "db container/port reachable" bash -c "docker compose -f '$ROOT/docker-compose.yml' ps | grep -q db || nc -z localhost 5432"
check "api /health" curl -sf http://localhost:8000/health
check "api /api/status" curl -sf http://localhost:8000/api/status
check "web reachable" curl -sf http://localhost:3000
if [ -f "$ROOT/apps/api/.env" ]; then
  if grep -q '^GEMINI_API_KEY=.\+' "$ROOT/apps/api/.env"; then echo "PASS  gemini key present (value hidden)"; PASS=$((PASS+1)); else echo "WARN  gemini key not set (AI will show setup state)"; fi
else
  echo "WARN  apps/api/.env missing (copy from .env.example)"
fi

echo "---"
echo "doctor: $PASS passed, $FAIL failed"
[ "$FAIL" -eq 0 ]
