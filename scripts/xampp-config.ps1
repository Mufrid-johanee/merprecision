# MedPrecision - XAMPP paths (edit here if you move XAMPP)
$script:ProjectRoot = "E:\baadbaki\extra project\medprecision"
$script:XamppRoot   = "C:\xampp"
$script:XamppPhp    = "C:\xampp\php\php.exe"
$script:XamppMysql  = "C:\xampp\mysql\bin"
$script:ApiHost     = "127.0.0.1"
$script:ApiPort     = 8000
$script:FrontendPort = 3000
$script:ReverbPort    = 8080

function Set-XamppPath {
    if (-not (Test-Path $script:XamppPhp)) {
        throw "PHP not found at $($script:XamppPhp). Check scripts\xampp-config.ps1"
    }
    $phpBin = Split-Path $script:XamppPhp -Parent
    $env:XAMPP_PHP = $script:XamppPhp
    $env:Path = "$phpBin;$script:XamppMysql;" + $env:Path
    Set-Location $script:ProjectRoot
}

function Invoke-Artisan {
    param([Parameter(ValueFromRemainingArguments = $true)][string[]]$Args)
    Set-XamppPath
    & $script:XamppPhp (Join-Path $script:ProjectRoot "artisan") @Args
    if ($LASTEXITCODE -ne 0) { throw "artisan failed: $($Args -join ' ')" }
}

function Test-MySqlRunning {
    $mysqladmin = Join-Path $script:XamppMysql "mysqladmin.exe"
    if (-not (Test-Path $mysqladmin)) { return $true }

    $prev = $ErrorActionPreference
    $ErrorActionPreference = 'SilentlyContinue'
    try {
        & $mysqladmin -u root ping 2>$null | Out-Null
        return $LASTEXITCODE -eq 0
    } catch {
        return $false
    } finally {
        $ErrorActionPreference = $prev
    }
}

function Start-MySqlIfNeeded {
    if (Test-MySqlRunning) {
        Write-Host "[OK] MySQL is running" -ForegroundColor Green
        return
    }

    Write-Host "[..] MySQL is not running - attempting to start..." -ForegroundColor Yellow

    $mysqlStart = Join-Path $script:XamppRoot "mysql_start.bat"
    if (Test-Path $mysqlStart) {
        Start-Process -FilePath $mysqlStart -WindowStyle Hidden
        Start-Sleep -Seconds 6
        if (Test-MySqlRunning) {
            Write-Host "[OK] MySQL started via XAMPP" -ForegroundColor Green
            return
        }
    }

    $mysqld = Join-Path $script:XamppRoot "mysql\bin\mysqld.exe"
    $myIni  = Join-Path $script:XamppRoot "mysql\bin\my.ini"
    if (Test-Path $mysqld) {
        Write-Host "[..] Starting mysqld directly..." -ForegroundColor Yellow
        $mysqldArgs = @()
        if (Test-Path $myIni) { $mysqldArgs += "--defaults-file=$myIni" }
        Start-Process -FilePath $mysqld -ArgumentList $mysqldArgs -WindowStyle Hidden
        Start-Sleep -Seconds 6
        if (Test-MySqlRunning) {
            Write-Host "[OK] MySQL started" -ForegroundColor Green
            return
        }
    }

    Write-Host "[!!] Could not start MySQL automatically." -ForegroundColor Red
    Write-Host '    Open XAMPP Control Panel, start MySQL, then run start.bat again.' -ForegroundColor Yellow
}
