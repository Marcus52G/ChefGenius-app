#!/bin/bash

# Recipe App Startup Script for macOS/Linux

echo ""
echo "========================================"
echo "  Recipe App - Startup Script"
echo "========================================"
echo ""

# Check if backend folder exists
if [ ! -d "backend" ]; then
    echo "Error: backend folder not found!"
    echo "Please run this script from the recipe-app root directory"
    exit 1
fi

# Check if firebase-key.json exists
if [ ! -f "backend/firebase-key.json" ]; then
    echo ""
    echo "WARNING: firebase-key.json not found in backend/"
    echo ""
    echo "Before starting the backend, you need to:"
    echo "1. Create a Firebase project at https://console.firebase.google.com"
    echo "2. Download the service account key as JSON"
    echo "3. Save it as backend/firebase-key.json"
    echo ""
    read -p "Press Enter to continue..."
fi

# Check if node_modules exists in backend
if [ ! -d "backend/node_modules" ]; then
    echo ""
    echo "Installing backend dependencies..."
    cd backend
    npm install
    cd ..
    echo "Backend dependencies installed!"
    echo ""
fi

# Check if node_modules exists in frontend
if [ ! -d "node_modules" ]; then
    echo ""
    echo "Installing frontend dependencies..."
    npm install
    echo "Frontend dependencies installed!"
    echo ""
fi

echo ""
echo "Starting Recipe App..."
echo ""
echo "IMPORTANT: You need TWO terminal windows:"
echo ""
echo "Terminal 1 - Start the backend:"
echo "  cd backend"
echo "  npm start"
echo ""
echo "Terminal 2 - Start the frontend:"
echo "  npm start"
echo "  (or: expo start)"
echo ""

# Make the script executable
chmod +x "$0"

# Open backend in new terminal (macOS)
if [[ "$OSTYPE" == "darwin"* ]]; then
    echo "Opening backend terminal..."
    open -a Terminal "$PWD/backend" -c "npm start"
    sleep 2
    echo "Opening frontend terminal..."
    open -a Terminal "$PWD" -c "npm start"
# For Linux, try to open in new terminals
elif [[ "$OSTYPE" == "linux"* ]]; then
    echo "Opening terminals..."
    cd backend
    x-terminal-emulator -e "npm start" &
    cd ..
    x-terminal-emulator -e "npm start" &
fi

echo ""
echo "Startup complete!"
echo "Check both terminal windows for any errors."
echo ""
