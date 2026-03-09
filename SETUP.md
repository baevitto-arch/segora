# Segora Setup Guide

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Setup Database

Make sure PostgreSQL is running on your system. Then:

```bash
cd backend

# Generate Prisma Client
npm run prisma:generate

# Create database and run migrations
npx prisma migrate dev --name init

# Seed the database with campus data
npm run prisma:seed
```

### 3. Run Development Server

From the root directory:
```bash
npm run dev
```

This will start:
- **Backend**: http://localhost:5000
- **Frontend**: http://localhost:5173

## Database Setup Options

### Option A: Using Local PostgreSQL
1. Install PostgreSQL from https://www.postgresql.org/download/
2. Create a database named `segora`
3. Update `DATABASE_URL` in `backend/.env`:
   ```env
   DATABASE_URL="postgresql://postgres:your-password@localhost:5432/segora?schema=public"
   ```

### Option B: Using Docker
```bash
docker run -d \
  --name segora-db \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=segora \
  -p 5432:5432 \
  postgres:15
```

## Testing the Setup

### Backend Health Check
```bash
curl http://localhost:5000/api/health
```

### Frontend
Open http://localhost:5173 in your browser

## Default Credentials

After seeding, you can login with:
- **Email**: `demo@segora.com`
- **Password**: `password123`

## Available Scripts

### Root
- `npm run dev` - Run both backend and frontend
- `npm run dev:backend` - Run backend only
- `npm run dev:frontend` - Run frontend only

### Backend
- `npm run dev` - Development mode with hot reload
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run prisma:generate` - Generate Prisma Client
- `npm run prisma:migrate` - Run migrations
- `npm run prisma:seed` - Seed database
- `npm run prisma:studio` - Open Prisma Studio (database GUI)

### Frontend
- `npm run dev` - Development mode
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## Project Structure

```
segora/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma      # Database schema
│   │   └── seed.ts            # Seed script
│   ├── src/
│   │   ├── config/            # Configuration
│   │   ├── middleware/        # Auth, error handling
│   │   ├── routes/            # API routes
│   │   ├── utils/             # Helpers
│   │   └── index.ts           # Entry point
│   └── uploads/               # File uploads
├── frontend/
│   ├── src/
│   │   ├── components/        # React components
│   │   ├── pages/             # Page components
│   │   ├── hooks/             # Custom hooks
│   │   └── App.tsx            # Main app
│   └── index.html
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)

### Campus
- `GET /api/campus` - List campuses
- `GET /api/campus/:id` - Get campus details
- `GET /api/campus/:id/stats` - Get campus statistics

## Troubleshooting

### Database Connection Error
- Make sure PostgreSQL is running
- Check `DATABASE_URL` in `backend/.env`
- Verify database `segora` exists

### Port Already in Use
- Backend: Change `PORT` in `backend/.env`
- Frontend: Change port in `frontend/vite.config.ts`

### Prisma Client Errors
```bash
cd backend
npm run prisma:generate
```

## Next Steps

After setup, continue with:
1. ✅ Project setup (DONE)
2. ✅ Database schema (DONE)
3. ✅ Seed data (DONE)
4. ⏳ Auth system
5. ⏳ User profile
6. ⏳ Feed & posts
7. ⏳ And more...
