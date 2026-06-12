@echo off
title MedPrecision — Migrate Database
cd /d "E:\extra project\medprecision"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0artisan.ps1" migrate --force
echo.
echo Done. Press any key to close...
pause >nul
