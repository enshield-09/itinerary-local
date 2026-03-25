@echo off
REM Start web app + local ML server (Windows)
REM Run server in one terminal, then run: npm run web:local

cd /d "%~dp0\.."

echo.
echo === Option 1: Run server first (in another terminal) ===
echo   cd server
echo   python -m uvicorn app:app --host 0.0.0.0 --port 5050
echo.
echo === Option 2: Starting ML Server in new window ===
start "ML Server" cmd /k "cd /d %~dp0..\server && python -m uvicorn app:app --host 0.0.0.0 --port 5050"

timeout /t 4 /nobreak >nul

echo === Starting Web App ===
echo Open http://localhost:8081 in your browser
echo.
call npm run web:local
