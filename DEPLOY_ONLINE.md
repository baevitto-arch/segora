# 🚀 Panduan Deploy Segora ke Production (Online)

Panduan lengkap untuk deploy aplikasi Segora agar bisa diakses publik secara online.

---

## 📋 Pilihan Deployment

### ✅ Opsi Recommended: Railway + Vercel (GRATIS)

| Service | Platform | Cost |
|---------|----------|------|
| Backend | Railway.app | Free (500 jam/bulan) |
| Database | Railway PostgreSQL | Free (1GB storage) |
| Frontend | Vercel | Free (Unlimited) |
| Domain | NamaDomain/Niagahoster | ~Rp 150rb/tahun |

**Total:** Rp 0/month (hanya bayar domain jika mau custom domain)

---

## 🎯 Langkah 1: Deploy Database & Backend ke Railway

### 1.1 Buat Akun Railway

1. Buka https://railway.app
2. Klik **"Start a New Project"**
3. Login dengan GitHub account
4. Authorize Railway

### 1.2 Buat PostgreSQL Database

1. Klik **"New Project"**
2. Pilih **"New Database"** → **"Provision PostgreSQL"**
3. Tunggu database dibuat
4. Copy **DATABASE_URL** dari Variables tab
   ```
   postgresql://postgres:xxxx@xxxx.railway.app:5432/railway
   ```

### 1.3 Deploy Backend ke Railway

1. Di project yang sama, klik **"New"** → **"GitHub Repo"**
2. Pilih repository `segora` Anda
3. Railway akan otomatis detect backend

**Configure Backend:**

```bash
# Root directory
cd backend

# Install dependencies
npm install

# Generate Prisma
npx prisma generate

# Migrate database
npx prisma migrate deploy

# Seed database
npx prisma db seed
```

### 1.4 Setup Environment Variables di Railway

Di Railway dashboard → Variables, tambahkan:

```env
NODE_ENV=production
PORT=5000
DATABASE_URL=postgresql://postgres:xxxx@xxxx.railway.app:5432/railway
JWT_SECRET=your_super_secure_jwt_secret_min_32_characters
FRONTEND_URL=https://segora.vercel.app
MAX_FILE_SIZE=5242880
UPLOAD_PATH=./uploads
```

**Generate JWT Secret:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 1.5 Configure Railway Build

Buat file `railway.json` di root backend:

```json
{
  "$schema": "https://railway.app/railway.schema.json",
  "build": {
    "builder": "NIXPACKS",
    "buildCommand": "npm install && npx prisma generate && npx prisma migrate deploy"
  },
  "deploy": {
    "startCommand": "npm run start",
    "healthcheckPath": "/api/health",
    "healthcheckTimeout": 100,
    "restartPolicyType": "ON_FAILURE"
  }
}
```

### 1.6 Deploy Backend

1. Klik **"Deploy"** di Railway dashboard
2. Tunggu deployment selesai (~2-3 menit)
3. Copy **Public URL** backend (contoh: `https://segora-backend-production.up.railway.app`)

---

## 🎨 Langkah 2: Deploy Frontend ke Vercel

### 2.1 Buat Akun Vercel

1. Buka https://vercel.com
2. Klik **"Sign Up"** dengan GitHub
3. Authorize Vercel

### 2.2 Import Project

1. Klik **"Add New Project"**
2. Pilih **"Import Git Repository"**
3. Pilih repository `segora`
4. Klik **"Import"**

### 2.3 Configure Frontend

**Framework Preset:** Vite  
**Root Directory:** `frontend`  
**Build Command:** `npm run build`  
**Output Directory:** `dist`  
**Install Command:** `npm install`

### 2.4 Setup Environment Variables di Vercel

Di Vercel dashboard → Settings → Environment Variables:

```env
VITE_API_URL=https://segora-backend-production.up.railway.app/api
VITE_SOCKET_URL=https://segora-backend-production.up.railway.app
VITE_NODE_ENV=production
```

**PENTING:** Ganti URL dengan Railway backend URL Anda!

### 2.5 Deploy Frontend

1. Klik **"Deploy"**
2. Tunggu deployment selesai (~1-2 menit)
3. Frontend live di: `https://segora.vercel.app`

---

## 🔗 Langkah 3: Update Backend CORS

Update `backend/src/index.ts` untuk allow Vercel domain:

```typescript
app.use(
  cors({
    origin: [
      'https://segora.vercel.app',
      'https://segora-yourdomain.com',
      'http://localhost:5173'
    ],
    credentials: true,
  })
);
```

Atau update `backend/.env`:
```env
FRONTEND_URL=https://segora.vercel.app
```

Dan di `backend/src/config/index.ts`:
```typescript
frontend: {
  url: process.env.FRONTEND_URL || 'http://localhost:5173',
},
```

---

## 🌐 Langkah 4: Setup Custom Domain (Optional)

### 4.1 Beli Domain

Recommended untuk Indonesia:
- **NamaDomain.com** - Rp 150rb/tahun (.com)
- **Niagahoster.co.id** - Rp 20rb/tahun (.my.id)
- **Domainesia.com** - Rp 145rb/tahun (.com)

**Recommended domain names:**
- `segora.com` (jika available)
- `segora.id`
- `segora.my.id` (murah!)
- `campusmarket.id`
- `jualbelikampus.com`

### 4.2 Setup Domain di Vercel

1. Vercel Dashboard → Project → Settings → Domains
2. Add domain: `segora.my.id`
3. Add www: `www.segora.my.id`
4. Vercel akan berikan nameserver:
   ```
   ns1.vercel-dns.com
   ns2.vercel-dns.com
   ```

### 4.3 Update Nameserver di Domain Provider

Login ke domain provider → DNS Management → Update Nameserver:
```
ns1.vercel-dns.com
ns2.vercel-dns.com
```

Tunggu propagasi DNS (5 menit - 24 jam)

### 4.4 Setup Custom Domain di Railway

1. Railway Dashboard → Settings → Domains
2. Add custom domain: `api.segora.my.id`
3. Update DNS A Record di Vercel:
   ```
   Type: A
   Name: api
   Value: [Railway IP]
   ```

---

## ⚙️ Langkah 5: Update Environment Variables

### Update Frontend (.env)

```env
VITE_API_URL=https://api.segora.my.id/api
VITE_SOCKET_URL=https://api.segora.my.id
```

### Update Backend (.env)

```env
FRONTEND_URL=https://segora.my.id
```

Redeploy kedua aplikasi setelah update env vars.

---

## 🧪 Langkah 6: Testing Production

### Test Health Check

```bash
curl https://api.segora.my.id/api/health
```

Expected response:
```json
{
  "success": true,
  "message": "Segora API is running",
  "timestamp": "2024-03-07T..."
}
```

### Test Frontend

1. Buka `https://segora.my.id`
2. Register akun baru
3. Login dengan demo account
4. Test create post
5. Test chat

### Test API Endpoints

```bash
# Get campuses
curl https://api.segora.my.id/api/campus

# Login
curl -X POST https://api.segora.my.id/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@segora.com","password":"password123"}'
```

---

## 🔧 Troubleshooting

### Backend tidak connect ke database

```bash
# Check DATABASE_URL di Railway Variables
# Pastikan format benar:
postgresql://user:password@host:port/database
```

### CORS Error di frontend

```bash
# Update backend CORS di src/index.ts
app.use(cors({
  origin: ['https://segora.vercel.app', 'https://segora.my.id'],
  credentials: true,
}))
```

### Socket.io tidak connect

```bash
# Pastikan VITE_SOCKET_URL benar
# Gunakan https:// bukan http://
# Tambahkan transports di socket config
```

### Database belum di-migrate

```bash
# Di Railway → Deployments → Logs
# Jalankan manual:
npx prisma migrate deploy
npx prisma db seed
```

---

## 📊 Monitoring & Analytics

### Railway Monitoring

1. Railway Dashboard → Metrics
2. Monitor:
   - CPU usage
   - Memory usage
   - Request count
   - Response time

### Vercel Analytics

1. Vercel Dashboard → Analytics
2. Enable:
   - Web Vitals
   - Page Views
   - Unique Visitors

### Error Tracking (Recommended)

Setup **Sentry** untuk error tracking:

```bash
# Install Sentry
npm install @sentry/react @sentry/node

# Initialize di backend & frontend
```

---

## 💰 Cost Breakdown

### Free Tier (Mulai)

| Service | Cost |
|---------|------|
| Railway Backend | Free (500 jam) |
| Railway Database | Free (1GB) |
| Vercel Frontend | Free |
| **Total** | **$0/month** |

### Paid Tier (Scale)

| Service | Cost |
|---------|------|
| Railway Hobby | $5/month |
| Railway Database | $5/month (10GB) |
| Vercel Pro | $20/month (optional) |
| Custom Domain | Rp 150rb/tahun |
| **Total** | **~$10-30/month** |

---

## 🎯 Checklist Deployment

- [ ] Buat Railway account
- [ ] Deploy PostgreSQL di Railway
- [ ] Copy DATABASE_URL
- [ ] Deploy backend ke Railway
- [ ] Setup backend environment variables
- [ ] Test backend health check
- [ ] Buat Vercel account
- [ ] Deploy frontend ke Vercel
- [ ] Setup frontend environment variables
- [ ] Test frontend connection
- [ ] Update CORS di backend
- [ ] Beli custom domain (optional)
- [ ] Setup domain di Vercel
- [ ] Setup domain di Railway
- [ ] Test semua fitur
- [ ] Monitor logs & errors

---

## 📱 Next Step: Marketing ke Mahasiswa

Setelah live, mulai promosi:

1. **Social Media:**
   - Instagram @segora.id
   - TikTok @segora.campus
   - Twitter @segora_id

2. **Campus Ambassador:**
   - Recruit 1 mahasiswa per kampus
   - Berikan insentif

3. **Launch Promo:**
   - Gratis posting pertama
   - Referral bonus
   - Flash sale launching

4. **Campus Groups:**
   - Join Facebook groups mahasiswa
   - Share di WhatsApp groups
   - Post di Telegram channels

---

**Siap untuk deploy! 🚀**

Follow langkah-langkah di atas dan Segora akan online dalam 30 menit!

Untuk bantuan lebih lanjut, cek dokumentasi:
- Railway: https://docs.railway.app
- Vercel: https://vercel.com/docs
- Prisma: https://pris.ly/d/migrate-guide
