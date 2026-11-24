# CampusLoop — Phase 2: Authentication, User Profiles & Authorization

## 1. Overview and Objectives

Phase 2 implements the complete authentication, session management, role-based authorization, and user profile system for **CampusLoop**.

Key deliverables completed:
- **User Mongoose Model:** Complete schema with password hashing, roles (`STUDENT`, `ADMIN`), and account statuses (`ACTIVE`, `SUSPENDED`).
- **Cryptographic Security:** Strong password hashing with **bcrypt** (work factor 10) and stateless token generation with **JWT**.
- **Secure Session Management:** Cookies set with `httpOnly`, `sameSite`, and `secure` flags, with fallback support for `Authorization: Bearer <token>` headers.
- **Role-Based Access Control (RBAC):** Server-enforced `authorize('ADMIN')` middleware preventing student accounts from calling admin endpoints.
- **Account Suspension Handling:** Suspended accounts are immediately forbidden from logging in or calling protected APIs.
- **User Profile Management:** Self-service endpoints to view/edit profile details and change passwords.
- **Development Admin Seeder:** Idempotent CLI script (`npm run seed:admin --workspace=server`) creating initial administrator accounts without public registration.
- **Client Auth Integration:** Zustand client session store, TanStack Query mutations, form handling with validation feedback, and route guards (`ProtectedRoute`, `AdminRoute`).
- **Comprehensive Test Suite:** 26 backend tests + frontend component tests (27 total tests passing).

---

## 2. API Specifications

### Authentication Routes (`/api/v1/auth`)

| Method | Endpoint | Protection | Description | Status Code |
|---|---|---|---|:---:|
| `POST` | `/register` | Public (Rate-limited) | Register a new student account, hashes password, sets auth cookie | `201 Created` |
| `POST` | `/login` | Public (Rate-limited) | Authenticates student/admin, verifies hash, sets auth cookie | `200 OK` |
| `POST` | `/logout` | Public | Clears `token` cookie | `200 OK` |
| `GET` | `/me` | `authenticate` | Restores current active session from cookie or Bearer header | `200 OK` |

### User Profile & Administration Routes (`/api/v1/users`)

| Method | Endpoint | Protection | Description | Status Code |
|---|---|---|---|:---:|
| `GET` | `/profile` | `authenticate` | Get logged-in user profile | `200 OK` |
| `PATCH` | `/profile` | `authenticate` | Update personal name or avatar URL | `200 OK` |
| `POST` | `/change-password` | `authenticate` | Update password with current password confirmation | `200 OK` |
| `GET` | `/` | `authenticate` + `authorize('ADMIN')` | List all registered users (Admin only) | `200 OK` |
| `PATCH` | `/:id/status` | `authenticate` + `authorize('ADMIN')` | Suspend or reactivate user accounts (Admin only) | `200 OK` |

---

## 3. Database Schema (Users Collection)

```typescript
{
  _id: ObjectId,
  name: string,                 // Min 2, max 60 chars
  email: string,                // Unique, lowercase, campus regex validated
  passwordHash: string,         // bcrypt hash (select: false)
  role: 'STUDENT' | 'ADMIN',    // Default: 'STUDENT'
  avatar: string,               // URL or empty string
  status: 'ACTIVE' | 'SUSPENDED', // Default: 'ACTIVE'
  createdAt: Date,
  updatedAt: Date
}
```

### Security Measures
1. `passwordHash` has `{ select: false }` to prevent accidental leakage in queries.
2. The model exposes `toSafeObject()` which maps user documents to public data without sensitive attributes.
3. Duplicate email registrations are checked and rejected with `409 Conflict`.
4. Password comparison uses constant-time bcrypt comparison via `user.comparePassword()`.

---

## 4. Frontend Auth Architecture

- **Session Store (`client/src/stores/authStore.ts`):** Lightweight Zustand store holding active user details and authentication status.
- **Session Restoration (`client/src/hooks/useAuth.ts`):** Automatically calls `GET /api/v1/auth/me` on application boot via TanStack Query to re-authenticate users transparently across page refreshes.
- **Route Guards:**
  - `ProtectedRoute`: Redirects unauthenticated users to `/login` preserving intended target path.
  - `AdminRoute`: Verifies `user.role === 'ADMIN'`; renders unauthorized warning if accessed by a student.
- **Views:**
  - `/login`: Email & password form with quick-fill demo buttons.
  - `/register`: Student registration form with password confirmation.
  - `/profile`: View and update user profile, edit avatar, change password.
  - `/admin/users`: Dedicated administrator table displaying all members with role badges and account suspension toggles.

---

## 5. Verification & Acceptance Results

| Acceptance Criterion | Result | Verification Method |
|---|:---:|---|
| Registration creates a valid user | **Passed** | Verified in `auth.test.ts` & persists in DB |
| Duplicate emails are rejected | **Passed** | Returns `409 Conflict` with clear message |
| Passwords are hashed | **Passed** | Verified bcrypt `$2b$` hash in MongoDB |
| Login returns a valid authenticated session | **Passed** | Returns signed JWT & `httpOnly` cookie |
| Logout invalidates the session | **Passed** | Clears `token` cookie |
| Protected APIs reject unauthenticated requests | **Passed** | Rejects missing/invalid tokens with `401 Unauthorized` |
| Students cannot access admin endpoints | **Passed** | `authorize('ADMIN')` returns `403 Forbidden` for students |
| Suspended users cannot access protected functionality | **Passed** | `authenticate` throws `403 Forbidden` for suspended accounts |
| Authentication tests pass | **Passed** | 26 / 26 backend tests and 1 frontend test passing (27 total) |
