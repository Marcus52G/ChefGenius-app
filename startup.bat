@echo off
REM Recipe App Startup Script for Windows

echo.
echo ========================================
echo  Recipe App - Startup Script
echo ========================================
echo.

REM Check if backend folder exists
if not exist "backend" (
    echo Error: backend folder not found!
    echo Please run this script from the recipe-app root directory
    pause
    exit /b 1
)

REM Check if firebase-key.json exists
if not exist "backend\firebase-key.json" (
    echo.
    echo WARNING: firebase-key.json not found in backend/
    echo.
    echo Before starting the backend, you need to:
    echo 1. Create a Firebase project at https://console.firebase.google.com
    echo 2. Download the service account key as JSON
    echo 3. Save it as backend/firebase-key.json
    echo.
    pause
)

REM Check if node_modules exists in backend
if not exist "backend\node_modules" (
    echo.
    echo Installing backend dependencies...
    cd backend
    call npm install
    cd ..
    echo Backend dependencies installed!
    echo.
)

REM Check if node_modules exists in frontend
if not exist "node_modules" (
    echo.
    echo Installing frontend dependencies...
    call npm install
    echo Frontend dependencies installed!
    echo.
)

echo.
echo Starting Recipe App...
echo.
echo IMPORTANT: You need TWO terminal windows:
echo.
echo Terminal 1 - Start the backend:
echo   cd backend
echo   npm start
echo.
echo Terminal 2 - Start the frontend:
echo   npm start
echo   (or: expo start)
echo.
echo Press any key to open the backend terminal...
pause

REM Open backend in new terminal
cd backend
start cmd /k "npm start"

timeout /t 3

REM Open frontend in another terminal
cd ..
start cmd /k "npm start"

echo.
echo Startup complete!
echo Check both terminal windows for any errors.
echo.
pause
