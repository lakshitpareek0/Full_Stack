# CampusLoop System Architecture

## 1. Architectural Style

CampusLoop is architected as a **Modular Monolith** using **TypeScript** across both client and server tiers.

### Request Flow Pattern
All API requests follow a strict unidirectional pipeline:
```
Request
  └── Global Rate Limiter (express-rate-limit)
        └── Security Headers (Helmet) & CORS
              └── Request Parsing & Morgan Logging
                    └── Authentication Middleware (JWT in httpOnly cookie - Phase 2)
                          └── Role Authorization (STUDENT | ADMIN - Phase 2)
                                └── Input Validation (Zod Schemas)
                                      └── Controller (Thin HTTP orchestration)
                                            └── Service (Business logic)
                                                  └── Model (Mongoose Schema & Indexes)
                                                        └── Database (MongoDB Atlas)
```

---

## 2. Tier Breakdown

### 2.1 Backend (`server/`)
- **`config/`**: Centralized, schema-validated environment configuration (`env.ts` with Zod) and connection managers (`database.ts` with Mongoose).
- **`middleware/`**: Cross-cutting HTTP middleware:
  - `errorHandler.ts`: Standardized error interception producing unified error envelopes.
  - `notFoundHandler.ts`: 404 route handling.
  - `rateLimiter.ts`: IP-based request throttling.
- **`modules/`**: Domain modules containing controllers, services, and routing:
  - Phase 1: `health/` (system runtime diagnostics and database reachability).
  - Phase 2: `auth/` and `users/`.
  - Phase 3-4: `marketplace/` and `categories/`.
  - Phase 5: `lost-found/` and `claims/`.
  - Phase 6: `messaging/` and `notifications/`.
  - Phase 8: `admin/` and `reports/`.
- **`utils/`**: Shared response formatting (`sendSuccess`, `sendError`), custom errors (`AppError`).

### 2.2 Frontend (`client/`)
- **`components/layout/`**: Application shell components including `Navbar`, `Footer`, and `Layout`.
- **`features/`**: Domain feature modules encapsulating feature-specific UI, hooks, and services.
- **`hooks/`**: Custom hooks integrating TanStack Query for server state and caching.
- **`lib/`**: Axios HTTP client (`apiClient`) configured with interceptors and base routing.
- **`pages/`**: Routable views (`HomePage`, `NotFoundPage`).
- **`types/`**: Domain interfaces and API payload types.

---

## 3. Database Architecture (MongoDB)

CampusLoop utilizes 8 principal collections:
1. `users`: Credentials, student profile, role (`STUDENT` | `ADMIN`), status (`ACTIVE` | `SUSPENDED`).
2. `listings`: Marketplace products, lost items, and found items.
3. `categories`: Taxonomy for marketplace listings.
4. `claims`: Structured ownership claims submitted on lost/found items.
5. `conversations`: Two-party messaging channels.
6. `messages`: Messages linked to conversations.
7. `notifications`: In-app alerts for listing updates, claims, and messages.
8. `reports`: Moderation reports for suspicious listings or behavior.

---

## 4. Environment and Workspaces

The root `package.json` coordinates dependencies across workspaces:
- `npm run dev`: Boots server and client in development mode.
- `npm run build`: Type-checks and creates production bundles.
- `npm run test`: Executes Vitest test suites across frontend and backend.
- `npm run typecheck`: Performs strict TypeScript static analysis.
