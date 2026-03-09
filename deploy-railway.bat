@echo off
REM Quick Deploy Script for Segora (Windows)
REM This script helps you deploy to Railway quickly

echo.
echo 🚀 Segora Quick Deploy to Railway
echo ==================================
echo.

REM Check if Railway CLI is installed
where railway >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ Railway CLI not found. Installing...
    npm install -g @railway/cli
)

REM Login to Railway
echo 📝 Logging in to Railway...
railway login

REM Initialize Railway project
echo 📦 Initializing Railway project...
railway init

REM Add PostgreSQL
echo 🗄️  Adding PostgreSQL database...
railway add postgresql

REM Get DATABASE_URL
echo 📋 Getting database credentials...
railway variables get DATABASE_URL > temp_db_url.txt

REM Set environment variables
echo ⚙️  Setting environment variables...
set /p jwt_secret="Enter JWT Secret (or press enter to generate): "
if "%jwt_secret%"=="" (
    for /f "delims=" %%i in ('node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"') do set jwt_secret=%%i
)
railway variables set JWT_SECRET=%jwt_secret%
railway variables set NODE_ENV=production
railway variables set PORT=5000

REM Set frontend URL
set /p frontend_url="Enter frontend URL (default: https://segora.vercel.app): "
if "%frontend_url%"=="" set frontend_url=https://segora.vercel.app
railway variables set FRONTEND_URL=%frontend_url%

REM Deploy
echo 🚀 Deploying to Railway...
railway up

REM Get project URL
echo 📋 Getting deployment URL...
railway domain

echo.
echo ✅ Backend deployed successfully!
echo.
echo Next steps:
echo 1. Update frontend .env with VITE_API_URL=https://[your-railway-url]/api
echo 2. Deploy frontend to Vercel
echo 3. Update backend FRONTEND_URL to Vercel URL
echo.
echo Happy coding! 🎉
pause
