@echo off
REM ============================================================
REM  server\start_server.bat - Start the AI inference server
REM  Serves the fine-tuned model at http://localhost:5050
REM ============================================================
title Itinerary AI - ML Server

cd /d "%~dp0"

REM Activate python venv
if not exist venv\Scripts\activate.bat (
    echo [ERROR] Python venv not found. Run setup.bat first!
    pause
    exit /b 1
)
call venv\Scripts\activate.bat

REM Check if trained model exists
if exist "..\training\output_model\adapter_config.json" (
    echo [OK] Found fine-tuned model - using AI_MODE=transformers
    set AI_MODE=transformers
) else (
    echo [INFO] No trained model found - using Ollama mode
    echo        Run training\train.bat first to use your custom model.
    set AI_MODE=ollama
)

echo.
echo ====================================================
echo   Itinerary AI Server starting on port 5050
echo   API: http://localhost:5050
echo   Health: http://localhost:5050/health
echo ====================================================
echo.

python -m uvicorn app:app --host 0.0.0.0 --port 5050
pause
