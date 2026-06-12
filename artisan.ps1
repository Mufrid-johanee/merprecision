# MedPrecision — Laravel artisan (Windows / XAMPP)
# Usage: .\artisan.ps1 db:seed | serve | migrate --force

$ErrorActionPreference = "Stop"
. "$PSScriptRoot\scripts\xampp-config.ps1"

Set-XamppPath

if ($args.Count -eq 0) {
    Write-Host "MedPrecision artisan" -ForegroundColor Cyan
    Write-Host "  .\artisan.ps1 serve"
    Write-Host "  .\artisan.ps1 db:seed"
    Write-Host "  .\artisan.ps1 migrate --force"
    Write-Host "  PHP: $script:XamppPhp"
    exit 0
}

& $script:XamppPhp (Join-Path $script:ProjectRoot "artisan") @args
exit $LASTEXITCODE
