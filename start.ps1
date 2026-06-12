# MedPrecision - one-click start: MySQL check, migrate, seed, API + frontend
# Usage: .\start.ps1   or double-click start.bat

$ErrorActionPreference = "Stop"
$Host.UI.RawUI.WindowTitle = "MedPrecision - Starting..."

try {
. "$PSScriptRoot\scripts\xampp-config.ps1"

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  MedPrecision - Auto Start" -ForegroundColor Cyan
Write-Host "  Project: $script:ProjectRoot" -ForegroundColor Gray
Write-Host "  PHP:     $script:XamppPhp" -ForegroundColor Gray
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Set-XamppPath

# 1. MySQL
Start-MySqlIfNeeded

# 2. Laravel setup
Write-Host "[..] Clearing config cache..." -ForegroundColor Yellow
Invoke-Artisan config:clear

Write-Host "[..] Ensuring APP_KEY is set..." -ForegroundColor Yellow
$envFile = Join-Path $script:ProjectRoot ".env"
$envText = Get-Content $envFile -Raw -ErrorAction SilentlyContinue
if ($envText -notmatch 'APP_KEY=base64:[A-Za-z0-9+/=]+') {
    Invoke-Artisan key:generate --force
}

Write-Host "[..] Running migrations..." -ForegroundColor Yellow
try {
    Invoke-Artisan migrate --force
} catch {
    Write-Host "[!!] Migration warning: $_" -ForegroundColor Yellow
}

Write-Host "[..] Seeding database..." -ForegroundColor Yellow
try {
    Invoke-Artisan db:seed --force
} catch {
    Write-Host "[!!] Seed warning (may be partial): $_" -ForegroundColor Yellow
}

# 3. Start API in new window
$apiUrl = "http://${script:ApiHost}:$($script:ApiPort)"
$serveScript = @"
`$host.UI.RawUI.WindowTitle = 'MedPrecision API - $apiUrl'
Set-Location '$script:ProjectRoot'
`$env:Path = '$($script:XamppPhp | Split-Path);$script:XamppMysql;' + `$env:Path
& '$script:XamppPhp' artisan serve --host=$($script:ApiHost) --port=$($script:ApiPort) --no-reload
pause
"@

Write-Host "[..] Starting Laravel API ($apiUrl)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList @(
    "-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", $serveScript
) -WindowStyle Normal

Start-Sleep -Seconds 2

# 4. Start Reverb WebSocket server in new window
$reverbUrl = "ws://${script:ApiHost}:$($script:ReverbPort)"
$reverbScript = @"
`$host.UI.RawUI.WindowTitle = 'MedPrecision Reverb - $reverbUrl'
Set-Location '$script:ProjectRoot'
`$env:Path = '$($script:XamppPhp | Split-Path);$script:XamppMysql;' + `$env:Path
& '$script:XamppPhp' artisan reverb:start --host=$($script:ApiHost) --port=$($script:ReverbPort)
pause
"@

Write-Host "[..] Starting Reverb WebSocket ($reverbUrl)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList @(
    "-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", $reverbScript
) -WindowStyle Normal

Start-Sleep -Seconds 2

# 5. Start frontend in new window
$frontUrl = "http://localhost:$($script:FrontendPort)"
$viteScript = @"
`$host.UI.RawUI.WindowTitle = 'MedPrecision Frontend - $frontUrl'
Set-Location '$script:ProjectRoot'
npm run dev
pause
"@

Write-Host "[..] Starting React frontend ($frontUrl)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList @(
    "-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", $viteScript
) -WindowStyle Normal

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "  All services starting!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "  Frontend:  $frontUrl" -ForegroundColor White
Write-Host "  API:       $apiUrl/api/v1" -ForegroundColor White
Write-Host "  Reverb:    $reverbUrl" -ForegroundColor White
Write-Host "  Admin:     Sign in with Google (mufridjohanee@gmail.com)" -ForegroundColor White
Write-Host ""
Write-Host "  Three new windows opened (API + Reverb + Frontend)." -ForegroundColor Gray
Write-Host "  Keep them open while you use the app." -ForegroundColor Gray
Write-Host ""
Write-Host "Press Enter to close this window..." -ForegroundColor DarkGray
Read-Host | Out-Null

} catch {
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Red
    Write-Host "  START FAILED" -ForegroundColor Red
    Write-Host "========================================" -ForegroundColor Red
    Write-Host ""
    Write-Host $_.Exception.Message -ForegroundColor Red
    if ($_.ScriptStackTrace) {
        Write-Host ""
        Write-Host $_.ScriptStackTrace -ForegroundColor DarkGray
    }
    Write-Host ""
    Write-Host "Common fixes:" -ForegroundColor Yellow
    Write-Host "  1. Open XAMPP Control Panel -> Start MySQL" -ForegroundColor Gray
    Write-Host "  2. Check scripts\xampp-config.ps1 PHP path" -ForegroundColor Gray
    Write-Host "  3. Run: npm install  (if frontend fails)" -ForegroundColor Gray
    Write-Host ""
    Read-Host "Press Enter to exit"
    exit 1
}
