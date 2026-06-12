@echo off
title MedPrecision — Start All
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0start.ps1"
if errorlevel 1 (
    echo.
    echo Start failed. Read the error above.
    pause
)
exit /b %ERRORLEVEL%
