# scripts/dev.ps1 - single-command local stack start on Windows
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot

Write-Host "Starting Postgres..."
docker compose -f (Join-Path $root "docker-compose.yml") up -d db | Out-Null

$deadline = (Get-Date).AddSeconds(60)
do {
  $ready = (Test-NetConnection -ComputerName localhost -Port 5432 -WarningAction SilentlyContinue).TcpTestSucceeded
  if (-not $ready) { Start-Sleep -Seconds 1 }
} until ($ready -or (Get-Date) -gt $deadline)
if (-not $ready) { throw "Postgres did not become reachable on port 5432" }

Write-Host "Applying migrations..."
Push-Location (Join-Path $root "apps/api")
try {
  & .\.venv\Scripts\python.exe -m alembic upgrade head
} finally { Pop-Location }

Write-Host "Starting API on http://127.0.0.1:8000 ..."
$apiOut = Join-Path $root ".dev-api.out.log"
$apiErr = Join-Path $root ".dev-api.err.log"
Start-Process -FilePath (Join-Path $root "apps/api/.venv/Scripts/python.exe") `
  -ArgumentList "-m","uvicorn","app.main:app","--host","127.0.0.1","--port","8000" `
  -WorkingDirectory (Join-Path $root "apps/api") `
  -RedirectStandardOutput $apiOut -RedirectStandardError $apiErr -WindowStyle Hidden

Write-Host "Starting web on http://127.0.0.1:3000 ..."
$webOut = Join-Path $root ".dev-web.out.log"
$webErr = Join-Path $root ".dev-web.err.log"
Start-Process -FilePath "npm.cmd" -ArgumentList "run","dev" `
  -WorkingDirectory (Join-Path $root "apps/web") `
  -RedirectStandardOutput $webOut -RedirectStandardError $webErr -WindowStyle Hidden

Write-Host "Stack start requested. Run: powershell -File scripts/doctor.ps1"
