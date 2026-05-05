# Team Task Manager

A full-stack team collaboration and task management application.

**Stack:** React + Vite + Tailwind CSS | Node.js + Express.js | PostgreSQL + Prisma | JWT + bcrypt

---

## Quick Start

### 1. Backend

```bash
cd backend

# Install dependencies
npm install

# Copy and configure environment
cp .env.example .env
# → Edit DATABASE_URL to your PostgreSQL connection string

# Run database migrations
npm run db:migrate

# Seed demo data
npm run db:seed

# Start dev server
npm run dev
```

Server runs at: `http://localhost:5000`

### 2. Frontend

```bash
cd frontend

# Install dependencies
npm install

# Copy environment
cp .env.example .env

# Start dev server
npm run dev
```

App runs at: `http://localhost:5173`

---

## Demo Accounts (after seeding)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@example.com | Admin@1234 |
| Member | bob@example.com | Member@1234 |
| Member | carol@example.com | Member@1234 |

---

## API Base URL

```
http://localhost:5000/api/v1
```

### Key Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /auth/register | Register user |
| POST | /auth/login | Login |
| POST | /auth/refresh | Refresh access token |
| GET | /auth/me | Current user |
| GET | /projects | List projects |
| POST | /projects | Create project (Admin) |
| POST | /projects/:id/members | Add member (Admin) |
| GET | /tasks | List tasks |
| POST | /tasks | Create task (Admin) |
| PATCH | /tasks/:id/status | Update status (Assignee/Admin) |
| GET | /tasks/dashboard/stats | Dashboard stats |
| GET | /users | List users (Admin) |

---

## Deployment (Railway)

### Backend
1. Create a Railway project
2. Add PostgreSQL plugin — Railway auto-sets `DATABASE_URL`
3. Add a Node.js service from your Git repo
4. Set env vars: `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `FRONTEND_URL`, `NODE_ENV=production`
5. The `railway.json` handles build + migration automatically

### Frontend
- Deploy to **Vercel** (recommended) or Railway static site
- Set `VITE_API_BASE_URL` to your Railway backend URL

---

## Project Structure

```
team-task-manager/
├── backend/          # Express + Prisma API
└── frontend/         # React + Vite + Tailwind
```
