# 🎉 Segora - Campus Marketplace Platform

**Status:** ✅ Production Ready (100% Complete)  
**Version:** 1.0.0  
**Last Updated:** March 7, 2026

Platform jual beli khusus mahasiswa dengan isolasi per kampus.

## 🌟 Features

### ✅ Fully Implemented
- 🔐 User authentication & authorization (JWT)
- 🏫 Campus isolation (60+ Indonesian universities)
- 📝 Marketplace posts (JUAL & CARI)
- 💬 Real-time chat (Socket.io)
- 🔔 Real-time notifications
- 🛒 Transaction management with order tracking
- ⭐ Rating & review system
- 📊 Trending feed & "Lagi Dicari" algorithm
- ⚡ Flash sales
- 🛡️ Admin dashboard & moderation
- 🎨 Dark mode
- 📱 Mobile responsive design
- ⚙️ Error handling & loading states

---

## 🚀 Tech Stack

### Backend
- **Node.js** + **TypeScript** + **Express**
- **PostgreSQL** + **Prisma ORM**
- **Socket.io** (real-time chat & notifications)
- **JWT** Authentication
- **bcryptjs** (password hashing)

### Frontend
- **React** + **TypeScript** + **Vite**
- **TailwindCSS** (styling)
- **React Router** (routing)
- **TanStack Query** (data fetching)
- **Zustand** (state management)
- **Socket.io Client** (real-time)
- **React Hook Form** (forms)

---

## 📋 Prerequisites

- Node.js >= 18
- PostgreSQL >= 14
- npm or yarn
- Docker (optional, for database)

---

## 🛠️ Quick Start

### 1. Install Dependencies

```bash
# Install root dependencies
npm install

# Install all workspace dependencies
npm run install:all
```

### 2. Setup Database

**Option A: Using Docker (Recommended)**
```bash
docker run -d --name segora-db \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=segora \
  -p 5432:5432 \
  postgres:15
```

**Option B: Existing PostgreSQL**
Update `DATABASE_URL` in `backend/.env`

```bash
cd backend

# Generate Prisma Client
npm run prisma:generate

# Run migrations and seed data
npm run db:setup
```

This will:
- Create all database tables
- Seed 60+ Indonesian universities (PTN, PTS, Kedinasan)
- Create demo user: `demo@segora.com` / `password123`

### 3. Environment Variables

Backend (`backend/.env`):
```env
PORT=5000
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/segora?schema=public"
JWT_SECRET=your-secret-key
FRONTEND_URL=http://localhost:5173
```

Frontend (`frontend/.env`):
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

---

## 🏃 Running the Application

### Development Mode

```bash
# Run both backend & frontend concurrently
npm run dev

# Or run separately
npm run dev:backend  # Backend on port 5000
npm run dev:frontend # Frontend on port 5173
```

### Production Build

```bash
# Build both backend and frontend
npm run build

# Start backend
cd backend && npm run start

# Serve frontend (nginx recommended)
```

### Production Deployment (PM2)

```bash
# Install PM2 globally
npm install -g pm2

# Start with PM2
pm2 start ecosystem.config.js

# Save PM2 configuration
pm2 save
pm2 startup
```

---

## 🔐 Default Credentials

**Demo User:**
- **Email:** `demo@segora.com`
- **Password:** `password123`
- **Campus:** Universitas Indonesia
- **Role:** Verified Seller

**Make Admin:**
```sql
UPDATE "User" SET "isAdmin" = true WHERE email = 'demo@segora.com';
```

---

## 📁 Project Structure

```
segora/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma    # Database schema (15+ models)
│   │   ├── seed.ts          # Seed data (60+ campuses)
│   │   └── migrations/      # Database migrations
│   ├── src/
│   │   ├── config/          # Configuration
│   │   ├── middleware/      # Express middleware
│   │   ├── routes/          # API routes (13 files)
│   │   ├── utils/           # Utilities
│   │   └── index.ts         # Entry point (Express + Socket.io)
│   └── uploads/             # File uploads
├── frontend/
│   ├── src/
│   │   ├── components/      # Reusable components
│   │   ├── pages/           # Page components (18 pages)
│   │   ├── services/        # API services
│   │   ├── stores/          # Zustand stores
│   │   ├── utils/           # Utilities
│   │   └── App.tsx          # Main app
│   └── index.html
├── PROGRESS_STEP17.md       # Complete progress documentation
├── DEPLOYMENT.md            # Production deployment guide
├── API.md                   # API documentation
└── ecosystem.config.js      # PM2 configuration
```

---

## 📊 Database Schema

### Main Entities (15+ Models)
- **User** - Mahasiswa dengan kampus
- **Campus** - PTN/PTS/Kedinasan (60+ seeded)
- **Post** - Iklan (JUAL/CARI)
- **Comment** - Komentar postingan
- **Like** - Like postingan
- **Transaction** - Transaksi jual beli
- **ChatRoom** & **Message** - Chat system
- **FlashSale** - Flash sale
- **Review** - Rating & review
- **Notification** - Notifikasi real-time
- **Report** - Post reports
- **AdminActivityLog** - Admin activity tracking

---

## 📡 API Endpoints (60+)

### Authentication
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)

### Posts
- `GET /api/posts` - Get all posts (with filters)
- `POST /api/posts` - Create new post
- `GET /api/posts/:id` - Get post detail
- `PATCH /api/posts/:id` - Update post
- `DELETE /api/posts/:id` - Delete post

### Transactions
- `GET /api/transactions/my` - Get my transactions
- `POST /api/transactions` - Create transaction
- `PATCH /api/transactions/:id/status` - Update status
- `DELETE /api/transactions/:id` - Cancel transaction

### Chat
- `GET /api/chat/rooms` - Get chat rooms
- `POST /api/chat/rooms/:id/messages` - Send message
- `GET /api/chat/rooms/:id/messages` - Get messages

### Admin
- `GET /api/admin/dashboard` - Dashboard analytics
- `GET /api/admin/users` - User management
- `PATCH /api/admin/users/:id/toggle-status` - Ban/unban
- `GET /api/admin/reports` - Report management

**Full API documentation:** [`API.md`](./API.md)

---

## 📚 Documentation

| Document | Description |
|----------|-------------|
| [`README.md`](./README.md) | This file - Quick start guide |
| [`API.md`](./API.md) | Complete API documentation |
| [`DEPLOYMENT.md`](./DEPLOYMENT.md) | Production deployment guide |
| [`PROGRESS_STEP17.md`](./PROGRESS_STEP17.md) | Final progress & testing report |
| [`SETUP.md`](./SETUP.md) | Detailed setup instructions |
| [`QUICKSTART.md`](./QUICKSTART.md) | Quick reference |

---

## 🧪 Testing

```bash
# Start development server
npm run dev

# Access application
# Frontend: http://localhost:5173
# Backend: http://localhost:5000

# Test health check
curl http://localhost:5000/api/health
```

---

## 🎯 Features Roadmap (Complete)

- [x] Project setup & dependencies
- [x] PostgreSQL + Prisma schema
- [x] Seed data kampus (60+)
- [x] Auth system (Register + Login + JWT)
- [x] User profile + seller mode toggle
- [x] Feed + sistem postingan
- [x] Like, komentar, share, save, report
- [x] Flash Sale system
- [x] Chat room + Socket.io
- [x] Feed "Lagi Dicari"
- [x] Notifikasi real-time
- [x] Search & Filter
- [x] Rating & Review + Verified Badge
- [x] Riwayat Transaksi
- [x] Admin Dashboard
- [x] Dark mode toggle
- [x] Error handling & loading states
- [x] Final testing & bug fixes

---

## 🔧 Useful Commands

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

# PM2 (Production)
pm2 start ecosystem.config.js
pm2 monit
pm2 logs segora-backend
```

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License.

---

## 👥 Team

Built with ❤️ for Indonesian students

---

## 🆘 Support

For detailed deployment instructions, see [`DEPLOYMENT.md`](./DEPLOYMENT.md)

For API documentation, see [`API.md`](./API.md)

For complete progress report, see [`PROGRESS_STEP17.md`](./PROGRESS_STEP17.md)
