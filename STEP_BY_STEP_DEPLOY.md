# 🚀 Panduan Step-by-Step Deploy Segora

Saya akan pandu Anda step-by-step sampai Segora online!

---

## 📋 Yang Kita Akan Gunakan:

| Service | Untuk Apa | Cost |
|---------|-----------|------|
| **GitHub** | Hosting code | FREE |
| **Railway** | Backend + Database | FREE (500 jam/bulan) |
| **Vercel** | Frontend | FREE (unlimited) |

**Total: Rp 0/month** ✅

---

## 🔧 STEP 1: Push Code ke GitHub (5 menit)

### A. Buat Repository GitHub

1. Buka https://github.com/new
2. Repository name: `segora`
3. Pilih **Private** atau **Public** (terserah)
4. **JANGAN** centang "Add README"
5. Klik **Create repository**

### B. Push Code ke GitHub

Buka **Command Prompt** atau **PowerShell** di folder `C:\Users\Asus\segora`:

```bash
# Initialize git (jika belum)
git init

# Add semua file
git add .

# Commit pertama
git commit -m "Initial commit - Segora ready for deployment"

# Connect ke GitHub (ganti USERNAME dengan username GitHub Anda)
git remote add origin https://github.com/USERNAME/segora.git

# Push ke GitHub
git branch -M main
git push -u origin main
```

**✅ Kalau sudah, lanjut ke Step 2!**

---

## 🔧 STEP 2: Setup Railway (7 menit)

### A. Buat Akun Railway

1. Buka https://railway.app
2. Klik **"Login"** → **"Sign in with GitHub"**
3. Authorize Railway
4. ✅ Login berhasil!

### B. Buat Database PostgreSQL

1. Di Railway dashboard, klik **"New Project"**
2. Pilih **"New Database"** → **"Provision PostgreSQL"**
3. Tunggu database dibuat (~30 detik)
4. Klik database yang sudah dibuat
5. Buka tab **"Variables"**
6. **COPY** nilai `DATABASE_URL` (simpan di Notepad!)

Contoh:
```
postgresql://postgres:abc123@xxxx.railway.app:5432/railway
```

### C. Deploy Backend ke Railway

1. Masih di project Railway yang sama
2. Klik **"New"** → **"GitHub Repo"**
3. Pilih repository **`segora`**
4. Railway akan mulai build otomatis

### D. Setup Environment Variables di Railway

1. Klik service backend yang baru dibuat
2. Buka tab **"Variables"**
3. Klik **"Add Variable"** → Tambahkan satu per satu:

```
NODE_ENV = production
PORT = 5000
DATABASE_URL = [paste yang dari step B]
JWT_SECRET = [generate random string]
FRONTEND_URL = https://segora.vercel.app
MAX_FILE_SIZE = 5242880
UPLOAD_PATH = ./uploads
```

**Cara generate JWT_SECRET:**
- Buka https://randomkeygen.com/
- Copy salah satu key (32 karakter)
- Paste ke JWT_SECRET

### E. Deploy Ulang

1. Railway akan auto-deploy setelah add variables
2. Tunggu deployment selesai (~2-3 menit)
3. Kalau sudah, klik **"Settings"** → **"Domains"**
4. **COPY** URL backend (contoh: `https://segora-production.up.railway.app`)

**✅ Backend sudah live! Lanjut ke Step 3!**

---

## 🔧 STEP 3: Deploy Frontend ke Vercel (5 menit)

### A. Buat Akun Vercel

1. Buka https://vercel.com
2. Klik **"Sign Up"** → **"Continue with GitHub"**
3. Authorize Vercel
4. ✅ Login berhasil!

### B. Import Project

1. Klik **"Add New Project"**
2. Pilih **"Import Git Repository"**
3. Pilih repository **`segora`**
4. Klik **"Import"**

### C. Configure Frontend

**Framework Preset:** Vite  
**Root Directory:** `frontend`  
**Build Command:** `npm run build`  
**Output Directory:** `dist`  
**Install Command:** `npm install`

### D. Setup Environment Variables di Vercel

1. Klik **"Environment Variables"**
2. Tambahkan satu per satu:

```
VITE_API_URL = https://[RAILWAY-BACKEND-URL]/api
VITE_SOCKET_URL = https://[RAILWAY-BACKEND-URL]
VITE_NODE_ENV = production
```

**PENTING:** Ganti `[RAILWAY-BACKEND-URL]` dengan URL dari Step 2E  
Contoh: `https://segora-production.up.railway.app`

### E. Deploy!

1. Klik **"Deploy"**
2. Tunggu deployment selesai (~1-2 menit)
3. ✅ Frontend live!

**URL frontend:** `https://segora-[random].vercel.app`

---

## 🔧 STEP 4: Update CORS di Backend (3 menit)

Sekarang kita perlu update backend agar allow frontend dari Vercel.

### A. Update Environment Variable di Railway

1. Buka Railway dashboard
2. Klik service backend
3. Tab **"Variables"**
4. Edit **FRONTEND_URL**:

```
FRONTEND_URL = https://segora-[random].vercel.app
```

(Ganti dengan URL Vercel dari Step 3E)

5. Railway akan auto-redeploy

### B. Test Health Check

Buka browser:
```
https://[RAILWAY-BACKEND-URL]/api/health
```

Harus muncul:
```json
{
  "success": true,
  "message": "Segora API is running",
  "timestamp": "..."
}
```

**✅ Backend & Frontend sudah connect!**

---

## 🔧 STEP 5: Test Aplikasi (5 menit)

### A. Test Frontend

1. Buka URL Vercel di browser
2. Klik **"Daftar"**
3. Isi form register:
   - Email: gunakan email kampus (.ac.id)
   - Password: password123
   - Full Name: Nama Anda
   - Campus: Pilih kampus
4. Klik **"Daftar"**
5. ✅ Register berhasil!

### B. Test Create Post

1. Login dengan akun yang baru dibuat
2. Klik **"Buat Post"**
3. Isi form:
   - Type: JUAL
   - Title: "Jual Laptop Bekas"
   - Description: "Laptop masih bagus"
   - Price: 3000000
   - Category: Electronics
4. Klik **"Post"**
5. ✅ Post berhasil!

### C. Test Chat (Optional)

1. Buka post yang baru dibuat
2. Klik **"Chat Seller"**
3. Kirim pesan
4. ✅ Chat terkirim!

---

## 🎉 SELESAI! APLIKASI SUDAH ONLINE!

### URLs Anda:

- **Frontend:** `https://segora-[random].vercel.app`
- **Backend:** `https://segora-production.up.railway.app`

### Yang Sudah Berjalan:

✅ Database PostgreSQL di Railway  
✅ Backend API live  
✅ Frontend React live  
✅ Authentication (Register/Login)  
✅ Create/Edit/Delete Posts  
✅ Chat System  
✅ Notifications  
✅ Admin Dashboard  

---

## 📱 STEP 6: Mulai Promosi!

### A. Share ke Social Media

**Instagram Story:**
```
🎓 Baru launch! Marketplace khusus mahasiswa!
Jual beli jadi lebih aman & mudah
Cek: [URL-VERCEL-ANDA]
#Segora #JualBeliKampus
```

**WhatsApp Groups:**
```
🎓 Halo teman-teman!

Ada marketplace baru khusus mahasiswa!
Nama: Segora
URL: [URL-VERCEL-ANDA]

✅ Aman (verifikasi email kampus)
✅ Mudah (chat langsung)
✅ Hemat (bisa CODan)

Yuk coba! 🛒
```

### B. Campus Ambassador

Cari 1 teman di setiap kampus untuk promote:
- Share ke WhatsApp groups kampus
- Post di Instagram story
- Share ke Telegram channels

---

## 🆘 Troubleshooting

### Problem: "Cannot connect to database"

**Solusi:**
1. Buka Railway dashboard
2. Check DATABASE_URL di Variables
3. Pastikan format benar: `postgresql://...`
4. Restart deployment

### Problem: "CORS Error"

**Solusi:**
1. Buka Railway dashboard
2. Update FRONTEND_URL dengan URL Vercel yang benar
3. Redeploy backend

### Problem: "Blank screen di frontend"

**Solusi:**
1. Buka browser console (F12)
2. Check error message
3. Pastikan VITE_API_URL benar di Vercel Variables
4. Redeploy frontend

### Problem: "Socket.io tidak connect"

**Solusi:**
1. Pastikan VITE_SOCKET_URL benar (tanpa /api)
2. Gunakan https:// bukan http://
3. Check browser console untuk error detail

---

## 📞 Butuh Bantuan?

Kalau ada masalah, screenshot error dan kasih tahu saya!

---

**Happy Deploying! 🚀**

Aplikasi Anda sekarang online dan siap dipakai!
