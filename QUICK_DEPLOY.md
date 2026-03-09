# ⚡ Quick Deploy - Segora dalam 10 Menit

Panduan super cepat untuk deploy Segora ke production.

---

## 🚀 Cara Tercepat: Railway + Vercel

### Step 1: Deploy Backend (5 menit)

1. **Buka Railway.app**
   ```
   → Login dengan GitHub
   → New Project → New Database → PostgreSQL
   → Copy DATABASE_URL
   ```

2. **Deploy Backend**
   ```
   → New → GitHub Repo → Pilih "segora"
   → Variables → Tambahkan:
     - DATABASE_URL (dari step 1)
     - JWT_SECRET (generate random 32 karakter)
     - FRONTEND_URL=https://segora.vercel.app
   → Deploy
   ```

3. **Copy Backend URL**
   ```
   Contoh: https://segora-backend-production.up.railway.app
   ```

### Step 2: Deploy Frontend (3 menit)

1. **Buka Vercel.com**
   ```
   → Login dengan GitHub
   → Add New Project → Import "segora"
   ```

2. **Configure**
   ```
   Framework: Vite
   Root Directory: frontend
   ```

3. **Environment Variables**
   ```
   VITE_API_URL=https://[RAILWAY-BACKEND-URL]/api
   VITE_SOCKET_URL=https://[RAILWAY-BACKEND-URL]
   ```

4. **Deploy**
   ```
   → Klik Deploy
   → Tunggu 1-2 menit
   ```

### Step 3: Test (2 menit)

```
1. Buka Vercel URL
2. Register dengan email kampus
3. Login
4. Test create post
```

**DONE! ✅**

---

## 📋 Checklist Cepat

- [ ] Railway account created
- [ ] PostgreSQL database created
- [ ] DATABASE_URL copied
- [ ] Backend deployed ke Railway
- [ ] Environment variables backend set
- [ ] Backend URL copied
- [ ] Vercel account created
- [ ] Frontend deployed ke Vercel
- [ ] Environment variables frontend set
- [ ] Frontend bisa diakses
- [ ] Test register & login
- [ ] Test create post

---

## 🎯 Environment Variables

### Backend (Railway)
```env
DATABASE_URL=postgresql://...
JWT_SECRET=random_32_karakter_string
FRONTEND_URL=https://segora.vercel.app
NODE_ENV=production
PORT=5000
```

### Frontend (Vercel)
```env
VITE_API_URL=https://[railway-url]/api
VITE_SOCKET_URL=https://[railway-url]
```

---

## 🔗 Useful Links

- Railway Dashboard: https://railway.app/dashboard
- Vercel Dashboard: https://vercel.com/dashboard
- Backend Health: https://[railway-url]/api/health
- Frontend: https://segora.vercel.app

---

## 🆘 Troubleshooting Cepat

### Backend Error
```
→ Check DATABASE_URL di Railway Variables
→ Check Logs di Railway
→ Restart deployment
```

### Frontend Blank
```
→ Check VITE_API_URL di Vercel Variables
→ Check browser console untuk error
→ Redeploy
```

### CORS Error
```
→ Update FRONTEND_URL di backend
→ Redeploy backend
```

---

**Total Time: ~10 menit** ⏱️

**Cost: $0/month** 💰

Happy Deploying! 🚀
