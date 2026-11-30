# CampusLoop

> **Smart Campus Marketplace and Lost & Found Platform**  
> Complete 10-Phase TypeScript MERN Modular Monolith with Socket.IO, Redis, Docker, and CI/CD.

---

## 📌 Project Overview

**CampusLoop** is a unified, full-stack digital campus platform built for university students to safely exchange academic items, report and claim lost or found belongings, communicate through real-time messaging, and manage transactions seamlessly.

The project is architected as a **TypeScript MERN Modular Monolith** managed using npm workspaces across a 10-phase structured implementation lifecycle.

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS, Lucide React, TanStack Query v5, Zustand, Socket.IO Client |
| **Backend** | Node.js (v20+), Express 4, TypeScript, Socket.IO 4, Mongoose 8 (MongoDB), ioredis 5 (Redis), Multer, Cloudinary, Zod, bcrypt, jsonwebtoken |
| **Security & Caching** | Helmet, CORS, httpOnly Cookies, Distributed Redis Rate Limiting, Memory Fallback Caching |
| **Containerization** | Docker, Docker Compose, Nginx Alpine |
| **CI / CD & Tests** | GitHub Actions, Vitest (92 automated tests passing, 100% pass rate), Supertest |

---

## 🎯 Ten-Phase Implementation Milestones

All 10 phases have been completed and verified against the authoritative specification (`CAMPUSLOOP_RAG.md`):

| Phase | Milestone Title | Documentation Report | Git Commit | Status |
| :---: | :--- | :--- | :---: | :---: |
| **01** | Foundation & Architecture | [Phase 1 Report](file:///Users/admin/Desktop/campus_loop/docs/PHASE_1_IMPLEMENTATION.md) | `f698960` | ✅ Complete |
| **02** | Authentication & RBAC | [Phase 2 Report](file:///Users/admin/Desktop/campus_loop/docs/PHASE_2_IMPLEMENTATION.md) | `2991067` | ✅ Complete |
| **03** | Marketplace Backend API | [Phase 3 Report](file:///Users/admin/Desktop/campus_loop/docs/PHASE_3_IMPLEMENTATION.md) | `e5a88f4` | ✅ Complete |
| **04** | Marketplace Frontend & Uploads | [Phase 4 Report](file:///Users/admin/Desktop/campus_loop/docs/PHASE_4_IMPLEMENTATION.md) | `a5b9d79` | ✅ Complete |
| **05** | Lost & Found and Claims | [Phase 5 Report](file:///Users/admin/Desktop/campus_loop/docs/PHASE_5_IMPLEMENTATION.md) | `c0ad0c5` | ✅ Complete |
| **06** | Real-Time Messaging (Socket.IO) | [Phase 6 Report](file:///Users/admin/Desktop/campus_loop/docs/PHASE_6_IMPLEMENTATION.md) | `4c78017` | ✅ Complete |
| **07** | Redis Caching & Rate Limiting | [Phase 7 Report](file:///Users/admin/Desktop/campus_loop/docs/PHASE_7_IMPLEMENTATION.md) | `20ef5c4` | ✅ Complete |
| **08** | Admin Dashboard & Analytics | [Phase 8 Report](file:///Users/admin/Desktop/campus_loop/docs/PHASE_8_IMPLEMENTATION.md) | `7aad953` | ✅ Complete |
| **09** | Hardening, Docker & CI | [Phase 9 Report](file:///Users/admin/Desktop/campus_loop/docs/PHASE_9_IMPLEMENTATION.md) | `9a6e6dd` | ✅ Complete |
| **10** | Final Deployment & Master Guide | [Phase 10 Report](file:///Users/admin/Desktop/campus_loop/docs/PHASE_10_IMPLEMENTATION.md) | `phase/10-final` | ✅ Complete |

- 👉 **[Technology Stack Specification](file:///Users/admin/Desktop/campus_loop/tech_stack.md)**
- 👉 **[Marketplace API Documentation](file:///Users/admin/Desktop/campus_loop/docs/api/marketplace.md)**

---

## 👥 Demo Accounts & Seeder

Run the pre-packaged demo seeder to populate realistic student listings, claims, active chat conversations, and content reports:

```bash
npm run seed:demo --workspace=server
```

### Pre-Configured Test Credentials

| Role | Name | Email | Password |
| :--- | :--- | :--- | :--- |
| **Administrator** | Campus Administrator | `admin@campusloop.edu` | `AdminPass123!` |
| **Student (Seller)** | Alice Johnson | `alice@campus.edu` | `CampusLoop2026!` |
| **Student (Buyer)** | Bob Smith | `bob@campus.edu` | `CampusLoop2026!` |
| **Student (Reporter)** | Carol Davis | `carol@campus.edu` | `CampusLoop2026!` |

---

## 🚀 Getting Started

### Local Development

```bash
# 1. Install all dependencies across npm workspaces
npm install

# 2. Configure environment variables
cp .env.example .env
cp server/.env.example server/.env
cp client/.env.example client/.env

# 3. Seed demo data (optional)
npm run seed:demo --workspace=server

# 4. Start frontend and backend concurrently
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000/api/v1`
- Health check: `http://localhost:5000/api/v1/health`

### Running with Docker Compose

```bash
docker compose up -d --build
```

---

## 🧪 Automated Testing & Verification

```bash
# Run TypeScript compilation checks across both workspaces:
npm run typecheck

# Run all 92 automated tests:
npm run test

# Run code linters:
npm run lint

# Compile production bundles:
npm run build
```

---

## 📁 Repository Structure

```
campusloop/
├── client/                     # Frontend client workspace (React 18 + Vite + Tailwind)
│   ├── src/
│   │   ├── components/         # Reusable UI (claims, layout, marketplace, auth)
│   │   ├── hooks/              # Custom TanStack Query & auth hooks
│   │   ├── lib/                # API clients (chatApi, claimsApi, marketplaceApi, socket)
│   │   ├── pages/              # SPA route pages (admin, auth, chat, lost-found, marketplace)
│   │   ├── types/              # Domain TypeScript types
│   │   ├── App.tsx             # Root application and route definitions
│   │   └── main.tsx            # Entry point
│   ├── Dockerfile              # Production Nginx multi-stage build
│   └── nginx.conf              # Nginx reverse proxy configuration
├── server/                     # Backend API workspace (Express + TypeScript)
│   ├── src/
│   │   ├── config/             # Environment, Database, Redis
│   │   ├── middleware/         # Auth, RateLimiter, DistributedRateLimiter, ErrorHandler
│   │   ├── modules/            # Domain modules (admin, auth, categories, chat, claims, health, listings, notifications, reports, upload, users)
│   │   ├── socket/             # Socket.IO connection & event handlers
│   │   ├── app.ts              # Express configuration
│   │   └── index.ts            # Entry point & HTTP server
│   ├── Dockerfile              # Multi-stage non-root Node.js production image
│   └── src/__tests__/          # 13 backend test suites (84 integration tests)
├── docs/                       # Technical architecture & phase reports (Phases 1-10)
├── .github/workflows/ci.yml    # GitHub Actions CI workflow
├── docker-compose.yml          # Container orchestration (MongoDB, Redis, Server, Client)
├── vercel.json                 # Vercel deployment manifest
├── railway.json                # Railway deployment manifest
└── package.json                # Root npm workspace configuration
```
