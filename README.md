# Store Rating App

A full-stack web application for submitting and managing store ratings with role-based access control.

## Tech Stack
- **Backend:** Express.js, Prisma ORM, PostgreSQL (Supabase)
- **Frontend:** React.js, Tailwind CSS, Context API, React Router
- **Auth:** JWT (httpOnly cookies), bcryptjs

## Roles
- **System Administrator** — manage users and stores, view KPIs
- **Normal User** — browse stores, submit and edit ratings
- **Store Owner** — view ratings submitted for their store

## Setup

### Backend
```bash
cd backend
npm install
```

Create a `.env` file:
```
DATABASE_URL="your_postgresql_connection_string"
JWT_SECRET="your_jwt_secret"
PORT=5000
```

Run migrations and start:
```bash
npx prisma migrate dev
npx prisma generate
node src/server.js
```

Seed the admin user:
```bash
node prisma/seed.js
```

Admin credentials:
- Email: `admin@storerate.com`
- Password: `Admin@1234`

### Frontend
```bash
cd frontend
npm install
npm run dev
```

App runs at `http://localhost:5173`
