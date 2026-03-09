# 🚀 Segora - Production Deployment Guide

Complete guide for deploying Segora Campus Marketplace to production.

---

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Database Setup](#database-setup)
3. [Environment Configuration](#environment-configuration)
4. [Build & Deploy](#build--deploy)
5. [Production Server Setup](#production-server-setup)
6. [PM2 Process Manager](#pm2-process-manager)
7. [Nginx Configuration](#nginx-configuration)
8. [SSL/HTTPS Setup](#sslhttps-setup)
9. [Monitoring & Maintenance](#monitoring--maintenance)
10. [Troubleshooting](#troubleshooting)

---

## Prerequisites

### Required Software
- **Node.js** >= 18.x
- **PostgreSQL** >= 14.x
- **npm** or **yarn**
- **Git**
- **Docker** (optional, for database)
- **PM2** (for process management)
- **Nginx** (for reverse proxy)

### Server Requirements
- **CPU:** 2 cores minimum (4 cores recommended)
- **RAM:** 2GB minimum (4GB recommended)
- **Storage:** 10GB minimum
- **OS:** Linux (Ubuntu 20.04+ recommended), Windows Server, or macOS

---

## Database Setup

### Option 1: Docker (Recommended for Development)

```bash
# Create and run PostgreSQL container
docker run -d \
  --name segora-db \
  -e POSTGRES_PASSWORD=your_secure_password \
  -e POSTGRES_DB=segora \
  -p 5432:5432 \
  -v segora_data:/var/lib/postgresql/data \
  postgres:15

# Verify container is running
docker ps

# Check logs
docker logs segora-db
```

### Option 2: Managed PostgreSQL (Production)

**Supabase:**
1. Create account at https://supabase.com
2. Create new project
3. Get connection string from Settings → Database
4. Update `DATABASE_URL` in `.env`

**Railway:**
1. Create account at https://railway.app
2. Create new PostgreSQL database
3. Get connection string from Variables
4. Update `DATABASE_URL` in `.env`

**AWS RDS:**
1. Create RDS PostgreSQL instance
2. Configure security groups
3. Get endpoint and credentials
4. Update `DATABASE_URL` in `.env`

### Option 3: Self-Hosted PostgreSQL

```bash
# Ubuntu/Debian
sudo apt update
sudo apt install postgresql postgresql-contrib

# Start PostgreSQL
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Create database and user
sudo -u postgres psql
CREATE DATABASE segora;
CREATE USER segora_user WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE segora TO segora_user;
\q
```

---

## Environment Configuration

### Backend (.env)

Create `backend/.env` with:

```env
# Environment
NODE_ENV=production

# Server
PORT=5000

# Database
DATABASE_URL="postgresql://segora_user:your_secure_password@localhost:5432/segora?schema=public"

# JWT Secret (Generate secure random string)
JWT_SECRET="your_super_secure_jwt_secret_key_min_32_chars"

# Frontend URL (your production domain)
FRONTEND_URL="https://your-domain.com"

# File Upload
MAX_FILE_SIZE=5242880
UPLOAD_PATH=./uploads

# Optional: Email (for future notifications)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# Optional: Cloudinary (for image storage)
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# Optional: Redis (for caching)
REDIS_URL="redis://localhost:6379"
```

### Frontend (.env)

Create `frontend/.env` with:

```env
# Backend API URL (your production API)
VITE_API_URL=https://api.your-domain.com/api

# Socket.io URL
VITE_SOCKET_URL=https://api.your-domain.com

# Environment
VITE_NODE_ENV=production
```

### Generate Secure Secrets

```bash
# Generate JWT secret
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Example output: 7f3b8c9d2e1a5f6g4h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z
```

---

## Build & Deploy

### Step 1: Clone Repository

```bash
# Clone repository
git clone https://github.com/your-username/segora.git
cd segora

# Or upload existing code
scp -r . user@server:/path/to/segora
```

### Step 2: Install Dependencies

```bash
# Install root dependencies
npm install

# Install workspace dependencies
npm install --workspaces
```

### Step 3: Setup Database

```bash
cd backend

# Generate Prisma Client
npm run prisma:generate

# Run migrations (production)
npm run prisma:migrate:prod

# Seed database with campuses
npm run prisma:seed

# Optional: Open Prisma Studio to verify
npm run prisma:studio
```

### Step 4: Build Application

```bash
# Return to root
cd ..

# Build both backend and frontend
npm run build

# Verify build
ls -la backend/dist
ls -la frontend/dist
```

### Step 5: Start Services

**Development:**
```bash
npm run dev
```

**Production (Manual):**
```bash
# Start backend
cd backend
npm run start

# In another terminal, serve frontend
cd ../frontend
npx serve dist -p 3000
```

**Production (PM2 - Recommended):**
See PM2 section below.

---

## Production Server Setup

### Ubuntu/Debian Server

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 18.x
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install PostgreSQL (if self-hosting)
sudo apt install -y postgresql postgresql-contrib

# Install PM2 globally
sudo npm install -g pm2

# Install Nginx
sudo apt install -y nginx

# Install Git
sudo apt install -y git

# Verify installations
node -v
npm -v
psql --version
pm2 -v
nginx -v
```

### Windows Server

```powershell
# Install Node.js (download from nodejs.org)
# Install PostgreSQL (download from postgresql.org)
# Install PM2
npm install -g pm2

# Install IIS or use Nginx for Windows
```

---

## PM2 Process Manager

### Install PM2

```bash
npm install -g pm2
```

### Create Ecosystem Configuration

Create `ecosystem.config.js` in project root:

```javascript
module.exports = {
  apps: [
    {
      name: 'segora-backend',
      cwd: './backend',
      script: 'npm',
      args: 'run start',
      env: {
        NODE_ENV: 'production',
        PORT: 5000,
      },
      error_file: './logs/backend-error.log',
      out_file: './logs/backend-out.log',
      log_file: './logs/backend-combined.log',
      time: true,
      instances: 'max',
      exec_mode: 'cluster',
      autorestart: true,
      max_memory_restart: '1G',
    },
  ],
};
```

### PM2 Commands

```bash
# Start application
pm2 start ecosystem.config.js

# Or start backend directly
cd backend
pm2 start npm --name "segora-backend" -- run start

# Monitor application
pm2 monit

# View logs
pm2 logs segora-backend

# Check status
pm2 status

# Restart application
pm2 restart segora-backend

# Stop application
pm2 stop segora-backend

# Delete application
pm2 delete segora-backend

# Save PM2 configuration (auto-start on reboot)
pm2 save

# Setup PM2 startup
pm2 startup
# Run the generated command
```

### PM2 Startup Script

```bash
# Generate startup script
pm2 startup

# Example output:
# [PM2] Init System found: systemd
# [PM2] Run:
# sudo env PATH=$PATH:/usr/bin pm2 startup systemd -u your-user --hp /home/your-user

# Run the command above, then:
pm2 save
```

---

## Nginx Configuration

### Install Nginx

```bash
sudo apt install nginx
sudo systemctl start nginx
sudo systemctl enable nginx
```

### Configure Nginx

Create `/etc/nginx/sites-available/segora`:

```nginx
server {
    listen 80;
    server_name your-domain.com www.your-domain.com;

    # Redirect HTTP to HTTPS (after SSL setup)
    # return 301 https://$server_name$request_uri;

    # Frontend
    location / {
        root /path/to/segora/frontend/dist;
        try_files $uri $uri/ /index.html;
        
        # Cache static assets
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        
        # Increase timeout for long-running requests
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    # Socket.io
    location /socket.io {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_cache_bypass $http_upgrade;
        
        # Socket.io specific settings
        proxy_read_timeout 86400;
        proxy_send_timeout 86400;
    }

    # Static uploads (optional - serve directly from backend)
    location /uploads {
        alias /path/to/segora/backend/uploads;
        expires 30d;
        add_header Cache-Control "public";
    }

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;
}
```

### Enable Site

```bash
# Create symbolic link
sudo ln -s /etc/nginx/sites-available/segora /etc/nginx/sites-enabled/segora

# Remove default site
sudo rm /etc/nginx/sites-enabled/default

# Test Nginx configuration
sudo nginx -t

# Reload Nginx
sudo systemctl reload nginx
```

---

## SSL/HTTPS Setup

### Option 1: Let's Encrypt (Free, Recommended)

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Obtain SSL certificate
sudo certbot --nginx -d your-domain.com -d www.your-domain.com

# Auto-renewal is setup automatically
# Test renewal
sudo certbot renew --dry-run
```

### Update Nginx Config for HTTPS

After Certbot runs, your config will be updated automatically:

```nginx
server {
    listen 443 ssl http2;
    server_name your-domain.com www.your-domain.com;

    ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;

    # SSL configuration
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_prefer_server_ciphers on;
    ssl_ciphers HIGH:!aNULL:!MD5;

    # ... rest of config
}

# Redirect HTTP to HTTPS
server {
    listen 80;
    server_name your-domain.com www.your-domain.com;
    return 301 https://$server_name$request_uri;
}
```

### Option 2: Cloudflare

1. Add your domain to Cloudflare
2. Update nameservers
3. Enable SSL/TLS → Full (strict)
4. Origin Server → Create Certificate
5. Install certificate on server

---

## Monitoring & Maintenance

### Application Monitoring

```bash
# PM2 monitoring
pm2 monit

# View logs in real-time
pm2 logs segora-backend

# Detailed stats
pm2 show segora-backend
```

### Database Maintenance

```bash
# Backup database
pg_dump -U segora_user segora > backup_$(date +%Y%m%d).sql

# Restore database
psql -U segora_user segora < backup_20240101.sql

# Vacuum database
psql -U segora_user segora -c "VACUUM ANALYZE;"
```

### Log Rotation

Create `/etc/logrotate.d/segora`:

```
/path/to/segora/logs/*.log {
    daily
    rotate 14
    compress
    delaycompress
    notifempty
    create 0640 your-user your-user
    sharedscripts
    postrotate
        pm2 reload segora-backend > /dev/null
    endscript
}
```

### Automated Backups

Create backup script `/usr/local/bin/backup-segora.sh`:

```bash
#!/bin/bash
BACKUP_DIR="/backups/segora"
DATE=$(date +%Y%m%d_%H%M%S)

mkdir -p $BACKUP_DIR

# Database backup
pg_dump -U segora_user segora | gzip > $BACKUP_DIR/db_$DATE.sql.gz

# Keep only last 7 backups
find $BACKUP_DIR -name "db_*.sql.gz" -mtime +7 -delete

echo "Backup completed: $DATE"
```

Setup cron job:

```bash
# Edit crontab
crontab -e

# Add daily backup at 2 AM
0 2 * * * /usr/local/bin/backup-segora.sh
```

---

## Troubleshooting

### Backend Not Starting

```bash
# Check PM2 logs
pm2 logs segora-backend --err

# Check if port is in use
lsof -i :5000

# Check database connection
cd backend
npm run prisma:studio
```

### Frontend Not Loading

```bash
# Check Nginx configuration
sudo nginx -t

# Check Nginx logs
sudo tail -f /var/log/nginx/error.log

# Verify build exists
ls -la frontend/dist
```

### Database Connection Issues

```bash
# Check PostgreSQL status
sudo systemctl status postgresql

# Test connection
psql -U segora_user -d segora -h localhost

# Check DATABASE_URL
cat backend/.env | grep DATABASE_URL
```

### Socket.io Not Connecting

```bash
# Check if Socket.io is listening
netstat -tulpn | grep 5000

# Verify Nginx WebSocket config
sudo cat /etc/nginx/sites-enabled/segora | grep -A 10 "socket.io"

# Check browser console for errors
```

### High Memory Usage

```bash
# Monitor memory
pm2 monit

# Restart with memory limit
pm2 restart segora-backend --max-memory-restart 500M

# Check for memory leaks
pm2 show segora-backend
```

---

## Quick Deployment Checklist

- [ ] Server provisioned and accessible
- [ ] Node.js 18+ installed
- [ ] PostgreSQL 14+ installed and running
- [ ] Database created and user configured
- [ ] Repository cloned/uploaded
- [ ] Dependencies installed
- [ ] Backend `.env` configured
- [ ] Frontend `.env` configured
- [ ] Database migrated and seeded
- [ ] Application built successfully
- [ ] PM2 configured and running
- [ ] Nginx configured and running
- [ ] SSL certificate installed
- [ ] Firewall configured (ports 80, 443, 5432)
- [ ] Backups configured
- [ ] Monitoring setup
- [ ] Tested all features

---

## Post-Deployment Verification

### Test Endpoints

```bash
# Health check
curl https://api.your-domain.com/api/health

# Get campuses
curl https://api.your-domain.com/api/campus

# Test authentication (use Postman or similar)
```

### Test Frontend

1. Visit https://your-domain.com
2. Register new account
3. Login
4. Create post
5. Test chat
6. Test notifications

### Monitor First 24 Hours

```bash
# Check error logs
pm2 logs segora-backend --lines 1000

# Monitor performance
pm2 monit

# Check database connections
psql -U segora_user -d segora -c "SELECT count(*) FROM pg_stat_activity;"
```

---

## Support & Resources

- **Documentation:** `/API.md`, `/README.md`, `/PROGRESS_STEP17.md`
- **PM2 Docs:** https://pm2.keymetrics.io
- **Nginx Docs:** https://nginx.org/en/docs/
- **Prisma Docs:** https://www.prisma.io/docs

---

**Deployment Complete! 🎉**

Your Segora platform is now live and ready for users!
