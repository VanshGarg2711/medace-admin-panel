@echo off
title medACE Admin Panel - Auto Start
echo ============================================
echo 🚀 Starting medACE Admin Panel
echo ============================================

:: Start backend
echo [1/2] Starting FastAPI backend...
cd backend
call venv\Scripts\activate
start cmd /k "title medACE Backend && uvicorn main:app --reload"

:: Start frontend
cd ..
echo [2/2] Starting Frontend (Vite)...
start cmd /k "title medACE Frontend && npm run dev"

echo ============================================
echo ✅ medACE Admin Panel is launching...
echo Frontend: http://localhost:5173
echo Backend:  http://127.0.0.1:8000
echo ============================================
pause
