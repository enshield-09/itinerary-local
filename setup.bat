@echo off
REM ============================================================
REM  Itinerary AI - ONE-CLICK SETUP FOR WINDOWS
REM  Run this ONCE after you get the project files.
REM  Double-click setup.bat or run it in cmd/powershell.
REM ============================================================
title Itinerary AI - Setup

cd /d "%~dp0"

echo.
echo ====================================================
echo   Itinerary AI - Windows Setup
echo ====================================================
echo.

REM ── 1. Check Node.js ──────────────────────────────────────
where node >nul 2>nul
if errorlevel 1 (
    echo [ERROR] Node.js not found.
    echo   Download it from: https://nodejs.org  (LTS version)
    echo   After installing, re-run this script.
    pause
    exit /b 1
)
echo [OK] Node.js found.

REM ── 2. Check Python ───────────────────────────────────────
where python >nul 2>nul
if errorlevel 1 (
    echo [ERROR] Python not found.
    echo   Download it from: https://www.python.org/downloads/
    echo   Check "Add Python to PATH" during install!
    pause
    exit /b 1
)
echo [OK] Python found.

REM ── 3. Install Node packages ───────────────────────────────
echo.
echo [1/3] Installing Node.js packages (npm install)...
npm install
if errorlevel 1 (
    echo [ERROR] npm install failed.
    pause
    exit /b 1
)
echo [OK] Node packages installed.

REM ── 4. Setup Python env for server ────────────────────────
echo.
echo [2/3] Setting up Python environment for server...
cd server
python -m venv venv
call venv\Scripts\activate.bat
pip install -r requirements.txt --quiet
call venv\Scripts\deactivate.bat
cd ..
echo [OK] Server Python environment ready.

REM ── 5. Setup Python env for training ──────────────────────
echo.
echo [3/3] Setting up Python environment for AI training...
cd training
python -m venv venv
call venv\Scripts\activate.bat
pip install -r requirements.txt --quiet
call venv\Scripts\deactivate.bat
cd ..
echo [OK] Training Python environment ready.

REM ── 6. Copy .env.example ──────────────────────────────────
if not exist .env (
    copy .env.example .env >nul
    echo [OK] Created .env from .env.example
    echo.
    echo  IMPORTANT: Open .env and add your API keys if needed.
) else (
    echo [OK] .env already exists, skipping.
)

echo.
echo ====================================================
echo   SETUP COMPLETE!
echo ====================================================
echo.
echo Next steps:
echo   1. [Optional] Add API keys to the .env file
echo   2. Train the AI model:     double-click  training\train.bat
echo   3. Start the AI server:    double-click  server\start_server.bat
echo   4. Start the web app:      double-click  run_web.bat
echo.
pause
