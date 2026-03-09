@echo off
echo ========================================
echo   Starting SEGERA Development Server
echo ========================================
echo.

REM Check if database is running
docker ps --format "{{.Names}}" | findstr "segora-db" >nul
if %ERRORLEVEL% NEQ 0 (
    echo [WARNING] Database container not running!
    echo Starting database...
    docker start segora-db
    if %ERRORLEVEL% NEQ 0 (
        echo.
        echo [ERROR] Could not start database!
        echo Please run setup.bat first or start Docker manually
        echo.
        pause
        exit /b 1
    )
    echo [OK] Database started
    timeout /t 3 /nobreak >nul
) else (
    echo [OK] Database is running
)

echo.
echo Starting development servers...
echo.
echo Frontend: http://localhost:5173
echo Backend:  http://localhost:5000
echo.
echo Press Ctrl+C to stop all servers
echo ========================================
echo.

REM Start both servers
call npm run dev
