# CAMCONX — Multi-Tenant Campus Operating System

CAMCONX is a decoupled enterprise multi-tenant education operating platform with separate **Frontend** and **Backend** architectures.

---

## Architecture Overview

```text
CampconX/
├── frontend/                     # Next.js 16 (App Router) + React 19 + Tailwind CSS
│   ├── src/
│   │   ├── app/                  # Next.js application pages & layout
│   │   ├── components/           # UI modules & dashboards
│   │   ├── context/              # State & Tenant context
│   │   ├── lib/api-client.ts     # Standalone HTTP client targeting backend API
│   │   └── types/                # TypeScript shared types
│   ├── package.json
│   └── .env.local                # NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
│
├── backend/                      # Express.js + TypeScript + Prisma Engine
│   ├── src/
│   │   ├── controllers/          # Request handlers
│   │   ├── routes/               # Modular Express API routers (/api/v1/...)
│   │   ├── middlewares/          # Multi-tenant isolation & security
│   │   ├── lib/prisma.ts         # Prisma client singleton
│   │   └── server.ts             # Express server setup & CORS
│   ├── prisma/
│   │   └── schema.prisma         # Multi-tenant schema (Identity, Tenants, Academics, LMS)
│   ├── package.json
│   └── .env                      # PORT=5000, DATABASE_URL, REDIS_URL, JWT_SECRET
│
├── docker-compose.yml            # PostgreSQL 16, Redis 7, MinIO Storage
└── package.json                  # Workspace orchestrator (runs both frontend & backend)
```

---

## Getting Started

### 1. Install All Dependencies
From the repository root:
```bash
pnpm install
```

### 2. Start Both Services in Parallel
```bash
pnpm dev
```
- **Frontend App**: [http://localhost:3002](http://localhost:3002)
- **Backend API**: [http://localhost:5000/api/v1](http://localhost:5000/api/v1)
- **Health Endpoint**: [http://localhost:5000/api/v1/health](http://localhost:5000/api/v1/health)

### Optional local infrastructure

Copy `compose.env.example` to `.env`, replace the placeholder credentials, then start PostgreSQL, Redis, and MinIO:

```powershell
Copy-Item compose.env.example .env
docker compose up -d
```

## Deploy the frontend to Vercel

Import this repository into Vercel and set the project **Root Directory** to `frontend`. Vercel detects the Next.js framework and uses the frontend build script. `frontend/vercel.json` limits the pnpm install to the frontend workspace and its dependencies.

The current frontend runs with in-memory demo data and does not call the standalone Express API. Changes are not persisted across refreshes. The backend and its PostgreSQL, Redis, and MinIO services need separate hosting and configuration if you want persistent, API-backed data.

---

## Independent Development Commands

| Task | Command |
|---|---|
| Run Frontend Only | `pnpm dev:frontend` (or `cd frontend && pnpm dev`) |
| Run Backend Only | `pnpm dev:backend` (or `cd backend && pnpm dev`) |
| Build Frontend | `pnpm build:frontend` |
| Build Backend | `pnpm build:backend` |
| Generate Prisma Client | `cd backend && pnpm prisma:generate` |
