#!/bin/bash

# Quick Deploy Script for Segora
# This script helps you deploy to Railway quickly

echo "🚀 Segora Quick Deploy to Railway"
echo "=================================="
echo ""

# Check if Railway CLI is installed
if ! command -v railway &> /dev/null
then
    echo "❌ Railway CLI not found. Installing..."
    npm install -g @railway/cli
fi

# Login to Railway
echo "📝 Logging in to Railway..."
railway login

# Initialize Railway project
echo "📦 Initializing Railway project..."
railway init

# Add PostgreSQL
echo "🗄️  Adding PostgreSQL database..."
railway add postgresql

# Get DATABASE_URL
echo "📋 Getting database credentials..."
railway variables get DATABASE_URL > /tmp/db_url.txt

# Set environment variables
echo "⚙️  Setting environment variables..."
read -p "Enter JWT Secret (or press enter to generate): " jwt_secret
if [ -z "$jwt_secret" ]; then
    jwt_secret=$(node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
fi
railway variables set JWT_SECRET="$jwt_secret"
railway variables set NODE_ENV=production
railway variables set PORT=5000

# Set frontend URL
read -p "Enter frontend URL (default: https://segora.vercel.app): " frontend_url
frontend_url=${frontend_url:-https://segora.vercel.app}
railway variables set FRONTEND_URL="$frontend_url"

# Deploy
echo "🚀 Deploying to Railway..."
railway up

# Get project URL
echo "📋 Getting deployment URL..."
project_url=$(railway domain)
echo ""
echo "✅ Backend deployed successfully!"
echo "🌐 Backend URL: https://$project_url"
echo ""
echo "Next steps:"
echo "1. Update frontend .env with VITE_API_URL=https://$project_url/api"
echo "2. Deploy frontend to Vercel"
echo "3. Update backend FRONTEND_URL to Vercel URL"
echo ""
echo "Happy coding! 🎉"
