@echo off
setlocal
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
    echo Error: Node.js was not found in PATH. Please install Node.js LTS and try again.
    pause
    exit /b 1
)

if not exist "node_modules" (
    echo Installing dependencies...
    call npm install
    if errorlevel 1 (
        echo Failed to install dependencies.
        pause
        exit /b 1
    )
)

if not exist "dist\client\index.html" (
    echo Building client...
    call npm run build
    if errorlevel 1 (
        echo Failed to build client.
        pause
        exit /b 1
    )
)

echo Starting Sleep Diary at http://127.0.0.1:3001 ...
echo Close this window or press Ctrl+C to stop the server.
echo.

start "" /b cmd /c "timeout /t 2 /nobreak >nul & start "" "http://127.0.0.1:3001""
call npx tsx src/server/index.ts

if errorlevel 1 (
    echo.
    echo Server exited with an error.
    pause
)
