@echo off
REM ============================================================
REM  training\train.bat - Train and fine-tune the AI model
REM  Run ONCE to train. Takes ~5-15 min with NVIDIA GPU,
REM  or ~40 min on CPU.
REM ============================================================
title Itinerary AI - Training Model

cd /d "%~dp0"

REM Activate venv
if not exist venv\Scripts\activate.bat (
    echo [ERROR] Python venv not found. Run setup.bat first!
    pause
    exit /b 1
)
call venv\Scripts\activate.bat

echo.
echo ====================================================
echo   Step 1: Preparing training data...
echo ====================================================
python prepare_data.py
if errorlevel 1 (
    echo [ERROR] Data preparation failed.
    pause
    exit /b 1
)

echo.
echo ====================================================
echo   Step 2: Fine-tuning the AI model
echo   This may take 5-40 minutes depending on hardware.
echo   NVIDIA GPU = ~5-15 min, CPU = ~40 min
echo ====================================================
echo.

REM Try GPU first (CUDA), fallback to CPU
nvidia-smi >nul 2>nul
if errorlevel 1 (
    echo No NVIDIA GPU detected - using CPU (slower)
    set CUDA_VISIBLE_DEVICES=
) else (
    echo NVIDIA GPU detected! Training will be much faster.
)

python train.py
if errorlevel 1 (
    echo [ERROR] Training failed.
    pause
    exit /b 1
)

echo.
echo ====================================================
echo   Training COMPLETE! Model saved to output_model\
echo ====================================================
echo.
echo Your fine-tuned model is ready.
echo Now run: server\start_server.bat
echo.
pause
