@echo off
title MedPrecision — API Server
cd /d "E:\extra project\medprecision"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0artisan.ps1" serve --host=127.0.0.1 --port=8000 --no-reload
pause
