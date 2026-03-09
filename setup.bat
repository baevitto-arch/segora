@echo off
echo ========================================
echo   SEGERA - Setup Script
echo   Campus Marketplace Platform
echo ========================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js not found!
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo [OK] Node.js found: 
node --version
echo.

REM Check if Docker is installed
where docker >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [WARNING] Docker not found!
    echo Database setup will be skipped.
    echo Please install Docker Desktop from https://docker.com/
    echo OR install PostgreSQL manually
    echo.
    set SKIP_DB=true
) else (
    echo [OK] Docker found
    set SKIP_DB=false
)
echo.

REM Install root dependencies
echo ========================================
echo   Installing root dependencies...
echo ========================================
call npm install
echo.

REM Install backend dependencies
echo ========================================
echo   Installing backend dependencies...
echo ========================================
cd backend
call npm install
echo.

REM Generate Prisma Client
echo ========================================
echo   Generating Prisma Client...
echo ========================================
call npx prisma generate
echo.

cd ..

REM Install frontend dependencies
echo ========================================
echo   Installing frontend dependencies...
echo ========================================
cd frontend
call npm install
echo.

cd ..

REM Database setup
if "%SKIP_DB%"=="false" (
    echo ========================================
    echo   Setting up Database...
    echo ========================================
    
    REM Check if container exists
    docker ps -a --format "{{.Names}}" | findstr "segora-db" >nul
    if %ERRORLEVEL% NEQ 0 (
        echo Creating PostgreSQL container...
        docker run -d --name segora-db ^
            -e POSTGRES_PASSWORD=postgres ^
            -e POSTGRES_DB=segora ^
            -p 5432:5432 ^
            postgres:15
        timeout /t 5 /nobreak >nul
    ) else (
        echo Starting existing database container...
        docker start segora-db
        timeout /t 3 /nobreak >nul
    )
    
    echo.
    echo Running database migrations...
    cd backend
    call npx prisma migrate dev --name init
    echo.
    
    echo Seeding database with sample data...
    call npx prisma db seed
    cd ..
    
    echo.
    echo [OK] Database setup complete!
) else (
    echo ========================================
    echo   Database setup skipped
    echo   Please setup PostgreSQL manually
    echo ========================================
)

echo.
echo ========================================
echo   SETUP COMPLETE!
echo ========================================
echo.
echo Next steps:
echo 1. Run: npm run dev
echo 2. Open: http://localhost:5173
echo 3. Login with: demo@segora.com / password123
echo.
echo For admin access:
echo 1. Run: cd backend ^&^& npx prisma studio
echo 2. Find user: demo@segora.com
echo 3. Set isAdmin = true
echo 4. Save
echo.
echo ========================================
echo.
pause
