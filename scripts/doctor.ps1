# scripts/doctor.ps1 - Windows doctor
$ErrorActionPreference = "Continue"
$pass=0; $fail=0
function Check($name, [scriptblock]$block) {
  try { & $block *> $null; if ($LASTEXITCODE -and $LASTEXITCODE -ne 0) { throw "exit $LASTEXITCODE" }; Write-Host "PASS  $name"; $script:pass++ }
  catch { Write-Host "FAIL  $name : $($_.Exception.Message)"; $script:fail++ }
}
Check "docker running" { docker info }
Check "db port 5432" { $t=Test-NetConnection -ComputerName localhost -Port 5432 -WarningAction SilentlyContinue; if(-not $t.TcpTestSucceeded){ throw "not reachable" } }
Check "api /health" { $r=Invoke-WebRequest -UseBasicParsing http://localhost:8000/health; if($r.StatusCode -ne 200){throw "status $($r.StatusCode)"} }
Check "api /api/status" { $r=Invoke-WebRequest -UseBasicParsing http://localhost:8000/api/status; if($r.StatusCode -ne 200){throw "status $($r.StatusCode)"} }
Check "web reachable" { $r=Invoke-WebRequest -UseBasicParsing http://localhost:3000; if($r.StatusCode -ne 200){throw "status $($r.StatusCode)"} }
$envPath = Join-Path $PSScriptRoot "..\apps\api\.env"
if (Test-Path $envPath) {
  $line = Get-Content $envPath | Where-Object { $_ -match '^GEMINI_API_KEY=' }
  if ($line -and $line -notmatch '^GEMINI_API_KEY=\s*$') { Write-Host "PASS  gemini key present (value hidden)"; $pass++ } else { Write-Host "WARN  gemini key not set (AI will show setup state)" }
} else { Write-Host "WARN  apps/api/.env missing (copy from .env.example)" }
Write-Host "---"
Write-Host "doctor: $pass passed, $fail failed"
if ($fail -gt 0) { exit 1 }
