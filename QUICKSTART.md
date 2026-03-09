# Segora - Quick Start Guide

## 🚀 Setup dalam 5 Menit

### 1. Install Dependencies
```bash
npm install
```

### 2. Setup Database (Pilih salah satu)

**Opsi A: Docker (Recommended)**
```bash
docker run -d --name segora-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=segora -p 5432:5432 postgres:15
```

**Opsi B: PostgreSQL Local**
1. Install PostgreSQL dari https://www.postgresql.org/download/
2. Buat database `segora`
3. Update `backend/.env`:
   ```env
   DATABASE_URL="postgresql://postgres:your-password@localhost:5432/segora?schema=public"
   ```

### 3. Initialize Database
```bash
cd backend
npm run prisma:generate
npx prisma migrate dev --name init
npm run prisma:seed
cd ..
```

### 4. Run Application
```bash
npm run dev
```

Buka http://localhost:5173

---

## 📝 Demo Credentials

```
Email: demo@segora.com
Password: password123
```

---

## ✅ Yang Sudah Selesai

- ✅ Project structure & dependencies
- ✅ Database schema (15+ models)
- ✅ 60+ kampus Indonesia (PTN, PTS, Kedinasan)
- ✅ Auth system (Register, Login, JWT)
- ✅ User profile & seller mode toggle
- ✅ Post system (JUAL & CARI)
- ✅ Interactions (Like, Comment, Save, Report)
- ✅ API endpoints lengkap
- ✅ Frontend pages (Login, Register, Profile)

---

## 🎯 Next Steps

Fitur yang siap diimplementasikan:
1. Feed page dengan filter & search
2. Create post page
3. Post detail page
4. Chat system
5. Flash sale
6. Dan lain-lain...

---

## 🛠️ Commands

```bash
# Development
npm run dev              # Run both backend & frontend
npm run dev:backend      # Backend only
npm run dev:frontend     # Frontend only

# Database
npm run prisma:generate  # Generate Prisma client
npm run prisma:migrate   # Run migrations
npm run prisma:seed      # Seed database
npm run prisma:studio    # Open Prisma Studio (GUI)

# Build
npm run build            # Build both
npm run build:backend    # Build backend
npm run build:frontend   # Build frontend
```

---

## 📂 Project Structure

```
segora/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma    # Database schema
│   │   └── seed.ts          # Seed data
│   ├── src/
│   │   ├── config/          # Configuration
│   │   ├── middleware/      # Auth, error handling
│   │   ├── routes/          # API routes
│   │   │   ├── auth.ts      # Login, register
│   │   │   ├── user.ts      # Profile, seller mode
│   │   │   ├── post.ts      # Posts CRUD
│   │   │   ├── interaction.ts # Like, comment, save
│   │   │   └── campus.ts    # Campus data
│   │   └── index.ts         # Express + Socket.io
│   └── uploads/
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── LoginPage.tsx
│   │   │   ├── RegisterPage.tsx
│   │   │   └── ProfilePage.tsx
│   │   ├── services/
│   │   │   ├── api.ts       # Axios setup
│   │   │   └── index.ts     # API functions
│   │   ├── stores/
│   │   │   └── authStore.ts # Zustand auth state
│   │   └── App.tsx          # Main app with routing
│   └── index.html
├── API.md                   # API documentation
├── SETUP.md                 # Detailed setup
└── README.md                # Project overview
```

---

## 🔧 Troubleshooting

**Database connection error?**
```bash
# Check PostgreSQL is running
docker ps | grep segora-db

# Or restart PostgreSQL service
```

**Port already in use?**
- Backend: Edit `PORT` in `backend/.env`
- Frontend: Edit port in `frontend/vite.config.ts`

**Prisma errors?**
```bash
cd backend
npm run prisma:generate
npm run prisma:migrate
```

---

## 📞 Need Help?

Check the documentation:
- `README.md` - Project overview
- `SETUP.md` - Detailed setup guide
- `API.md` - API documentation

Happy coding! 🚀
