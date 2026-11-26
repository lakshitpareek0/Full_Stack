# CampusLoop

> **Smart Campus Marketplace and Lost & Found Platform**  
> Individual Full-Stack Semester Project (CS1237 Full Stack Application Development)

---

## 📌 Project Overview

**CampusLoop** is a unified, full-stack digital campus platform built for university students to safely exchange academic items, report and claim lost or found belongings, communicate through real-time messaging, and manage transactions seamlessly.

The project is architected as a **TypeScript MERN Modular Monolith** managed using npm workspaces across a 10-phase structured implementation lifecycle.

---

## 🛠️ Technology Stack

### Frontend
- **Framework:** React 18 with TypeScript
- **Build Tool:** Vite
- **Styling:** Tailwind CSS
- **Icons:** Lucide React
- **Client State & Routing:** React Router v6, TanStack Query v5, Zustand
- **Networking:** Axios with standardized interceptors
- **Testing:** Vitest, React Testing Library, JSDOM

### Backend
- **Runtime:** Node.js (v20+)
- **Framework:** Express.js with TypeScript
- **Database ODM:** Mongoose (MongoDB Atlas / local MongoDB)
- **Validation:** Zod
- **Security:** Helmet, CORS, Cookie-parser, express-rate-limit
- **Logging:** Morgan
- **Testing:** Vitest, Supertest

---

## 📁 Repository Structure

```
campusloop/
├── client/                     # Frontend client workspace (React + Vite)
│   ├── src/
│   │   ├── components/layout/  # Navbar, Footer, Layout
│   │   ├── hooks/              # Query and mutation custom hooks
│   │   ├── lib/                # API client (Axios) and utility helpers
│   │   ├── pages/              # Route pages (HomePage, NotFoundPage)
│   │   ├── types/              # Frontend TypeScript definitions
│   │   ├── App.tsx             # Root application & routing
│   │   └── main.tsx            # React DOM mounting
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   ├── tsconfig.json
│   └── vite.config.ts
├── server/                     # Backend API workspace (Express + Mongoose)
│   ├── src/
│   │   ├── config/             # Environment parsing (Zod) and MongoDB driver
│   │   ├── middleware/         # Rate limiting, 404 handler, centralized errors
│   │   ├── modules/health/     # Health check module (controller, service, routes)
│   │   ├── routes/             # Versioned API routes (/api/v1)
│   │   ├── utils/              # Standardized API response and AppError classes
│   │   ├── app.ts              # Express application configuration
│   │   └── index.ts            # Server entry point and graceful shutdown
│   ├── package.json
│   ├── tsconfig.json
│   └── vitest.config.ts
├── docs/                       # Technical architecture & specification documents
│   ├── architecture.md         # System architecture and layer patterns
│   └── CAMPUSLOOP_RAG.md       # Authoritative 10-phase specification
├── .env.example                # Canonical environment variable templates
├── .gitignore                  # Git ignore rules
├── package.json                # Root npm workspace configuration
└── README.md                   # Project documentation
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js (>= 18.x or 20.x)
- npm (>= 9.x)
- MongoDB instance (MongoDB Atlas connection string or local MongoDB on `mongodb://localhost:27017/campusloop`)

### Installation

Clone the repository and install all dependencies for both workspaces:

```bash
# Clone repository
git clone <repo-url>
cd campus_loop

# Install npm workspaces dependencies
npm install
```

### Environment Configuration

Copy `.env.example` templates to `.env`:

```bash
cp .env.example .env
cp server/.env.example server/.env
cp client/.env.example client/.env
```

### Running Locally

```bash
# Start both client and server concurrently:
npm run dev

# Or run separately:
npm run dev:server   # Starts backend at http://localhost:5000
npm run dev:client   # Starts frontend at http://localhost:5173
```

### Verification & Testing

```bash
# Run TypeScript compilation checks across both workspaces:
npm run typecheck

# Run automated tests:
npm run test

# Run code linters:
npm run lint

# Build production artifacts:
npm run build
```

---

## 📡 API Health Endpoint

- **Endpoint:** `GET /api/v1/health` (also aliased at `GET /health`)
- **Sample Response:**
```json
{
  "success": true,
  "message": "CampusLoop API health check passed",
  "data": {
    "status": "UP",
    "timestamp": "2026-11-26T06:12:00.000Z",
    "uptimeSeconds": 42,
    "environment": "development",
    "version": "1.0.0",
    "system": {
      "nodeVersion": "v22.23.2",
      "platform": "darwin",
      "memoryUsageMB": { "rss": 45, "heapTotal": 20, "heapUsed": 15 },
      "freeMemoryMB": 8200,
      "totalMemoryMB": 16384
    },
    "database": {
      "status": "connected",
      "connected": true,
      "name": "campusloop"
    }
  }
}
```

---

## 🎯 Milestones Progress

- 👉 **[Phase 1 Implementation Report](file:///Users/admin/Desktop/campus_loop/docs/PHASE_1_IMPLEMENTATION.md)** (Repository Foundation & Architecture)
- 👉 **[Phase 2 Implementation Report](file:///Users/admin/Desktop/campus_loop/docs/PHASE_2_IMPLEMENTATION.md)** (Authentication, User Profiles & Authorization)
- 👉 **[Phase 3 Implementation Report](file:///Users/admin/Desktop/campus_loop/docs/PHASE_3_IMPLEMENTATION.md)** (Marketplace Backend & Database)
- 👉 **[Phase 4 Implementation Report](file:///Users/admin/Desktop/campus_loop/docs/PHASE_4_IMPLEMENTATION.md)** (Marketplace Frontend & Cloudinary Uploads)
- 👉 **[Phase 5 Implementation Report](file:///Users/admin/Desktop/campus_loop/docs/PHASE_5_IMPLEMENTATION.md)** (Lost & Found and Ownership Claims)
- 👉 **[Marketplace API Documentation](file:///Users/admin/Desktop/campus_loop/docs/api/marketplace.md)**
- 👉 **[Technology Stack Specification](file:///Users/admin/Desktop/campus_loop/tech_stack.md)**

### Phase 5 Complete Checklist
- [x] Dedicated Lost & Found portal with LOST/FOUND filters and instant search
- [x] Streamlined report item form with photo upload and location details
- [x] Claim model with compound indexes and status validation state machine
- [x] Self-claim and duplicate pending claim prevention
- [x] Finder ownership claim review workflow with Approve/Reject decisions and feedback
- [x] Automatic listing resolution to COMPLETED upon claim approval
- [x] In-app notification model and endpoints for claim status updates
- [x] Claimant status tracking dashboard (`/claims/my`)
- [x] 65 automated tests passing across client and server (100% pass rate)
