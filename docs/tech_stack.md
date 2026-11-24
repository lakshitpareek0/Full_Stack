# CampusLoop Technology Stack

This document details the complete, mandatory technology stack for **CampusLoop (Smart Campus Marketplace and Lost & Found Platform)**, an individual full-stack semester project for **CS1237 Full Stack Application Development**.

---

## 1. Architecture Overview

CampusLoop is architected as a **TypeScript MERN Modular Monolith** managed through **npm workspaces**.

```
campus_loop/
├── client/    # Frontend Workspace (React 18 + Vite + Tailwind CSS)
├── server/    # Backend Workspace (Express.js + TypeScript + Mongoose)
└── docs/      # Technical and Architecture Documentation
```

- **Architecture Style:** Modular Monolith (domain-separated modules, thin controllers, rich services)
- **Primary Language:** TypeScript (strict mode enabled across both frontend and backend)
- **Monorepo Manager:** npm workspaces
- **API Style:** RESTful JSON APIs + real-time WebSocket communication via Socket.IO

---

## 2. Frontend Technology Stack (`client/`)

| Technology | Version | Purpose | Architectural Rationale |
|---|---|---|---|
| **React** | `18.3.x` | Component-based UI Library | Industry-standard declarative UI component architecture. |
| **TypeScript** | `5.7.x` | Static Type Safety | Eliminates runtime type errors and ensures type consistency with backend contracts. |
| **Vite** | `6.0.x` | Build Tool & Dev Server | Sub-second Hot Module Replacement (HMR) and optimized Rollup production builds. |
| **Tailwind CSS** | `3.4.x` | Utility-first Styling | Rapid responsive design, custom campus brand color tokens, low CSS bundle size. |
| **React Router** | `6.28.x` | Client-side Routing | Declarative routing with layout nesting, protected route guards, and 404 handlers. |
| **TanStack Query** | `5.64.x` | Server State Management | Caching, deduplication, background polling, and automated query invalidation. |
| **Zustand** | `5.0.x` | Client State Management | Minimalist client store for session state without Redux boilerplate. |
| **Axios** | `1.7.x` | HTTP Client | Standardized request/response interceptors, cookie forwarding, error normalization. |
| **React Hook Form** | `7.54.x` | Form State Management | Performant form validation without unnecessary re-renders. |
| **Zod** | `3.24.x` | Schema Validation | Isomorphic validation across form inputs and API payload types. |
| **Lucide React** | `0.473.x` | Iconography | Lightweight, accessible SVG icon system. |
| **Vitest & RTL** | `2.1.x` | Component & Unit Testing | Fast in-memory DOM testing via JSDOM and Testing Library. |

---

## 3. Backend Technology Stack (`server/`)

| Technology | Version | Purpose | Architectural Rationale |
|---|---|---|---|
| **Node.js** | `22.x LTS` | JavaScript Runtime | Non-blocking I/O event-driven server runtime. |
| **Express.js** | `4.21.x` | Web Framework | Minimalist, robust REST API routing with middleware pipeline support. |
| **TypeScript** | `5.7.x` | Backend Type Safety | Strict typing across controllers, services, database schemas, and middleware. |
| **Mongoose** | `8.9.x` | MongoDB ODM | Schema validation, type-safe models, indexing, and connection lifecycle management. |
| **Zod** | `3.24.x` | Server-side Validation | Runtime validation for request bodies, query parameters, and environment configs. |
| **bcrypt** | `5.1.x` | Password Hashing | One-way cryptographic salting and hashing with work factor of 10. |
| **JWT (`jsonwebtoken`)** | `9.0.x` | Stateless Authentication | Cryptographic access tokens stored securely in `httpOnly` cookies. |
| **Cookie-parser** | `1.4.x` | Cookie Handling | Parses signed/unsigned authentication cookies on incoming requests. |
| **Helmet** | `8.0.x` | Security Headers | Sets `X-Content-Type-Options`, `X-Frame-Options`, `Strict-Transport-Security`, etc. |
| **express-rate-limit** | `7.5.x` | Request Throttling | Brute-force protection for authentication endpoints and general API defense. |
| **Morgan** | `1.10.x` | Request Logging | Standardized HTTP access logs in development and production formats. |
| **Vitest & Supertest** | `2.1.x / 7.0.x` | Backend Testing | Direct HTTP endpoint integration and database testing without mock fabrication. |

---

## 4. Database & Infrastructure

| Technology | Purpose | Implementation Phase |
|---|---|---|
| **MongoDB (Atlas / Local)** | Primary NoSQL Document Database | Phase 1 (Connection) & Phase 2+ (Models) |
| **Redis / Upstash** | Distributed Caching & Rate Limiting | Phase 7 |
| **Cloudinary** | Secure Cloud Image Storage & Transformation | Phase 4 |
| **Socket.IO** | Bi-directional Real-Time Messaging & Alerts | Phase 6 |
| **Docker & Docker Compose** | Local Development Containerization | Phase 9 |
| **Vercel / Railway** | Frontend & Backend Cloud Hosting | Phase 10 |

---

## 5. Explicit Technology Constraints

Per the authoritative project specification in `CAMPUSLOOP_RAG.md`:
- **Allowed:** React, TypeScript, Express, MongoDB (Mongoose), Redis, Cloudinary, Socket.IO, Tailwind CSS, Vite.
- **Prohibited:** Redux, Python, FastAPI, Django, Next.js, PostgreSQL, Prisma, Firebase, Supabase.
- **Data Integrity:** No mock data presented as completed backend features. All database operations persist in MongoDB.
