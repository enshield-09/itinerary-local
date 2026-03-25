@echo off
REM Full pipeline: prepare data -> train model
REM Run from project root or training folder

cd /d "%~dp0"

echo === Step 1: Preparing training data ===
python prepare_data.py
if errorlevel 1 exit /b 1

echo.
echo === Step 2: Training model (may take 15-45 min) ===
set CUDA_VISIBLE_DEVICES=
python train.py
if errorlevel 1 exit /b 1

echo.
echo === Done! Model saved to training\output_model\ ===
pause
