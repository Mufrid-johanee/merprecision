@echo off
title MedPrecision — Database Seed
cd /d "E:\extra project\medprecision"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0artisan.ps1" db:seed --force
echo.
echo Done. Press any key to close...
pause >nul
