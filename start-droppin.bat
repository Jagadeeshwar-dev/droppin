@echo off
title Droppin Launcher
echo Starting Droppin Backend (FastAPI on port 8000)...
start "Droppin Backend (FastAPI)" cmd /k "cd /d "%~dp0backend" && .\.venv\Scripts\uvicorn.exe app.main:app --host 127.0.0.1 --port 8000 --reload"

echo Starting Droppin Frontend (React + Vite on port 5173)...
start "Droppin Frontend (React)" cmd /k "cd /d "%~dp0frontend" && npm.cmd run dev -- --host 127.0.0.1 --port 5173"

echo Opening Droppin in your browser in 5 seconds...
timeout /t 5 /nobreak >nul
start http://127.0.0.1:5173/
echo Done! Keep the two black terminal windows open while using Droppin.
