# CampusLoop — Phase 1: Repository Foundation & Application Architecture

## 1. Overview and Objectives

Phase 1 establishes the complete full-stack architectural foundation for **CampusLoop (Smart Campus Marketplace and Lost & Found Platform)**.

The primary goals accomplished in this phase:
- Create a clean **TypeScript MERN Modular Monolith** codebase using **npm workspaces**.
- Implement an **Express.js** backend with enterprise-grade middleware (security, rate limiting, logging, error handling).
- Build a responsive **React 18 + Vite + Tailwind CSS** frontend client.
- Integrate **Mongoose / MongoDB** connection management with resilient reconnect and diagnostics.
- Provide a comprehensive **Health Check API** (`/api/v1/health`) and real-time frontend monitoring.
- Establish automated testing suites using **Vitest**, **Supertest**, and **React Testing Library**.
- Enforce strict security practices: no committed credentials, centralized environment schema validation, and complete `.env.example` templates.

---

## 2. Repository Structure (npm Workspaces Monorepo)

The repository uses npm workspaces to coordinate the frontend (`client`) and backend (`server`) within a single version-controlled repository:

```
campus_loop/
├── client/                               # Frontend Workspace (React 18 + Vite + Tailwind CSS)
│   ├── src/
│   │   ├── components/layout/            # Reusable shell layout (Navbar, Footer, Layout)
│   │   ├── hooks/                        # Custom hooks (useHealth with TanStack Query)
│   │   ├── lib/                          # Axios API client (apiClient) and utility helpers (cn)
│   │   ├── pages/                        # Routable views (HomePage, NotFoundPage)
│   │   ├── types/                        # Frontend TypeScript definitions
│   │   ├── App.tsx                       # Main application shell & React Router setup
│   │   ├── index.css                     # Tailwind CSS directives
│   │   ├── main.tsx                      # React 18 DOM mount entry point
│   │   └── vite-env.d.ts                 # Vite environment variable type declarations
│   ├── index.html                        # HTML5 entry template
│   ├── package.json                      # Frontend dependencies & scripts
│   ├── postcss.config.js                 # PostCSS configuration for Tailwind
│   ├── tailwind.config.js                # Custom Tailwind color palette & configuration
│   ├── tsconfig.json                     # Client TypeScript configuration (strict)
│   ├── vite.config.ts                    # Vite build tool and API proxy configuration
│   └── vitest.config.ts                  # Client testing configuration (JSDOM)
│
├── server/                               # Backend Workspace (Express.js + TypeScript + Mongoose)
│   ├── src/
│   │   ├── config/                       # Centralized configuration
│   │   │   ├── database.ts               # Resilient Mongoose connection manager & status reporter
│   │   │   └── env.ts                    # Zod-validated environment variable loader
│   │   ├── middleware/                   # Express HTTP middleware pipeline
│   │   │   ├── errorHandler.ts           # Centralized application error handler
│   │   │   ├── notFoundHandler.ts        # Structured 404 handler for unknown routes
│   │   │   └── rateLimiter.ts            # IP-based rate limiting (express-rate-limit)
│   │   ├── modules/health/               # Modular Health Check domain
│   │   │   ├── health.controller.ts      # Controller handling health requests
│   │   │   ├── health.routes.ts          # Express Router definition (/health, /health/ping)
│   │   │   └── health.service.ts         # Business logic for runtime, OS, and DB metrics
│   │   ├── routes/                       # Central versioned router (/api/v1)
│   │   │   └── index.ts                  # Route aggregations
│   │   ├── utils/                        # Shared backend utilities
│   │   │   ├── apiResponse.ts            # Standardized API response wrappers (sendSuccess, sendError)
│   │   │   └── appError.ts               # Custom typed operational errors
│   │   ├── app.ts                        # Express application setup and middleware binding
│   │   └── index.ts                      # HTTP server startup and graceful shutdown
│   ├── package.json                      # Backend dependencies & scripts
│   ├── tsconfig.json                     # Server TypeScript configuration (NodeNext)
│   └── vitest.config.ts                  # Server testing configuration
│
├── docs/                                 # Technical documentation
│   ├── architecture.md                   # Architectural diagrams, request flow, and data model
│   ├── CAMPUSLOOP_RAG.md                 # Master project specification and 10-phase plan
│   └── PHASE_1_IMPLEMENTATION.md         # Detailed Phase 1 execution report (this document)
│
├── .env.example                          # Root environment template (placeholders only)
├── .eslintrc.json                        # Global ESLint configuration
├── .gitignore                            # Comprehensive git ignore rules
├── .prettierrc                           # Code formatting rules
├── package.json                          # Root workspace orchestrator
└── README.md                             # Quickstart and overview
```

---

## 3. Backend Implementation Details

### 3.1 Request Pipeline
All incoming HTTP requests flow through a strictly ordered pipeline:
```
Client Request
  ├── 1. Helmet (HTTP security headers)
  ├── 2. CORS (Restricted to configured CLIENT_URL with credentials support)
  ├── 3. Global Rate Limiter (express-rate-limit, 300 requests / 15 min window)
  ├── 4. Body Parsers (express.json, express.urlencoded with 10MB limits)
  ├── 5. Cookie Parser (cookie-parser for future auth session handling)
  ├── 6. Morgan Logger (dev / combined format depending on NODE_ENV)
  ├── 7. Versioned API Router (/api/v1)
  ├── 8. 404 Not Found Handler (structured JSON error response)
  └── 9. Centralized Error Handler (handles AppError, Mongoose validation, unhandled exceptions)
```

### 3.2 Database Connection & Resilience (`database.ts`)
- Utilizes **Mongoose 8** with singleton connection lifecycle management.
- Handles database connections asynchronously with automatic retry logic (3 attempts with exponential delay).
- When MongoDB is not immediately reachable, the server continues in offline/degraded mode rather than crashing, reporting `status: "DEGRADED"` and `database.status: "disconnected"`.
- Once MongoDB connects, status updates to `status: "UP"` and `database.status: "connected"`.
- Handles `SIGINT` and `SIGTERM` signals for graceful HTTP and database disconnection.

### 3.3 Health Diagnostics API (`/api/v1/health`)
Provides complete operational visibility into system runtime health:
```json
{
  "success": true,
  "message": "CampusLoop API health check passed",
  "data": {
    "status": "UP",
    "timestamp": "2026-11-26T06:16:50.808Z",
    "uptimeSeconds": 42,
    "environment": "development",
    "version": "1.0.0",
    "system": {
      "nodeVersion": "v22.23.2",
      "platform": "darwin",
      "memoryUsageMB": {
        "rss": 79,
        "heapTotal": 34,
        "heapUsed": 21
      },
      "freeMemoryMB": 8200,
      "totalMemoryMB": 16384
    },
    "database": {
      "status": "connected",
      "connected": true,
      "host": "localhost",
      "name": "campusloop"
    }
  }
}
```

---

## 4. Frontend Implementation Details

### 4.1 Client Architecture & Technology Stack
- **Vite 6 + React 18:** Ultra-fast bundling, HMR, and modern JSX transform.
- **Tailwind CSS 3:** Clean, utility-first UI styling with custom brand color palette.
- **Lucide React:** Modern icon set across navigation, cards, and system status indicators.
- **TanStack Query (React Query v5):** Robust asynchronous server state fetching with auto-polling every 15 seconds to monitor backend and database state in real time.
- **Axios HTTP Client:** Standardized with error interceptors and environment-driven `baseURL`.

### 4.2 User Interface & Views
1. **Responsive Navbar:**
   - Brand logo and Phase 1 milestone badge.
   - Navigation links: *Marketplace*, *Lost & Found*, *Messages*.
   - Live system health pill reflecting real-time API connectivity (Connected / Degraded / Offline).
   - Mobile responsive slide-out hamburger navigation.
2. **Interactive Landing Page (`HomePage.tsx`):**
   - Hero header detailing CampusLoop's mission.
   - Live **System Architecture & Connectivity Dashboard** visualizing:
     - API Server Status, Environment, and Uptime.
     - MongoDB connection state and active host.
     - Server runtime metrics (Node.js version, platform, memory usage, heap).
     - Manual "Refresh Status" trigger.
   - Module Architecture Preview Cards outlining Phases 3–8.
3. **404 Not Found Page (`NotFoundPage.tsx`):**
   - Clean fallback screen with a direct link back to home.
4. **Footer (`Footer.tsx`):**
   - Project metadata, CS1237 course details, and milestone attribution.

---

## 5. Automated Testing & Verification

Comprehensive test suites were implemented and executed:

| Test Suite | File | Tests Run | Result | Focus Area |
|---|---|:---:|:---:|---|
| Backend Database Status | `server/src/__tests__/db.test.ts` | 1 | **Passed** | Mongoose connection status inspection |
| Backend Health Endpoints | `server/src/__tests__/health.test.ts` | 4 | **Passed** | `/health`, `/api/v1/health`, `/health/ping`, 404 handler |
| Backend MongoDB Integration | `server/src/__tests__/mongodb.connection.test.ts` | 3 | **Passed** | Live Mongoose connect, ping, and DB status response |
| Frontend Application Shell | `client/src/__tests__/App.test.tsx` | 1 | **Passed** | React component rendering and brand elements |
| TypeScript Type Checking | `npm run typecheck` | — | **Passed** | 0 errors across server and client |
| Production Build | `npm run build` | — | **Passed** | Successful build of client and server bundles |

**Total Tests:** 9 / 9 passed (100% pass rate).

---

## 6. How to Run the Project Locally

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Files
```bash
cp .env.example .env
cp server/.env.example server/.env
cp client/.env.example client/.env
```

### 3. Start Development Servers
```bash
# Run both client (port 5173) and backend (port 5000) concurrently:
npm run dev
```

### 4. Run Verification Commands
```bash
# Type check:
npm run typecheck

# Run automated tests:
npm run test

# Run linter:
npm run lint

# Build production bundles:
npm run build
```

---

## 7. Phase 1 Checklist & Sign-Off

- [x] Initialized npm workspaces (`client` and `server`)
- [x] React + Vite + Tailwind CSS frontend configured
- [x] Express + TypeScript backend configured
- [x] Strict TypeScript configuration across both workspaces
- [x] ESLint and Prettier configured
- [x] Environment variable schema validation with Zod
- [x] Modular folder structure established
- [x] Mongoose connection manager with reconnect resilience
- [x] Structured Health-Check API (`/api/v1/health`)
- [x] Frontend-to-backend communication via TanStack Query and Axios
- [x] Responsive layout with live system diagnostics card
- [x] Comprehensive documentation (`README.md`, `architecture.md`, `CAMPUSLOOP_RAG.md`)
- [x] Clean `.gitignore` and `.env.example` templates (0 secrets committed)
- [x] All 9 automated tests passing
- [x] Backend and frontend startup verified
