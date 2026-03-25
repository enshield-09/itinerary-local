@echo off
REM ============================================================
REM  run_web.bat - Start the Itinerary AI web app
REM  Double-click this to open the app in your browser.
REM ============================================================
title Itinerary AI - Web App

cd /d "%~dp0"

echo Starting Itinerary AI web app...
echo Open your browser at: http://localhost:8081
echo.
echo Press Ctrl+C to stop.
echo.

npm run web
pause
