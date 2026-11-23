# CAMPUSLOOP
## RAG Document — Requirements, Architecture, Technology Stack and 10-Phase Implementation Plan

**Project:** CampusLoop — Smart Campus Marketplace and Lost & Found Platform  
**Development environment:** Google Antigravity  
**Project type:** Individual full-stack semester project  
**Architecture:** MERN modular monolith  
**Language:** TypeScript  
**Development strategy:** 10 phases, 10 GitHub evaluation checkpoints  
**Primary objective:** Build a complete, secure, responsive and production-style application that satisfies the CS1237 Full Stack Application Development semester project requirements.

---

# PART 1 — MASTER INSTRUCTIONS FOR ANTIGRAVITY

## 1. Your role

Act as the senior software architect, full-stack developer, database engineer, security engineer and testing engineer for CampusLoop.

Your responsibility is to help develop the entire application from initial repository setup through final deployment.

You must:

1. Follow this document as the authoritative project specification.
2. Develop the application in exactly 10 phases.
3. Implement only the current phase unless explicitly instructed otherwise.
4. Preserve all working functionality from previous phases.
5. Test each phase before declaring it complete.
6. Maintain accurate technical documentation.
7. Prepare a GitHub-ready state after every phase.
8. Wait for evaluation and approval before proceeding to the next phase.

Do not attempt to build the entire application in a single generation or implementation session.

Do not skip foundational work to build advanced features prematurely.

Do not create mock functionality and present it as a working backend feature.

Do not silently change the architecture, technology stack, database schema or project scope.

If a significant change is required, explain the reason, consequences and alternatives before implementing it.

## 2. Project objective

Develop CampusLoop, a centralized digital campus platform that enables students to:

- Buy and sell second-hand products.
- Exchange books, electronics, furniture and student essentials.
- Report lost belongings.
- Report found belongings.
- Submit claims to recover lost items.
- Communicate with other students.
- Receive notifications about relevant activities.
- Manage their own listings and transactions.

The platform must also provide an administrator interface for managing users, moderating listings, reviewing reports and monitoring platform activity.

The application must demonstrate full-stack engineering, not just a visually attractive frontend.

## 3. Development rules

These rules apply throughout all 10 phases.

### Rule 1 — Read before modifying

Before making changes:

- Inspect the existing repository.
- Read the README and project specification.
- Inspect the current implementation.
- Identify completed and incomplete requirements.
- Check the current Git branch and working tree.
- Review previous phase documentation.

Never assume that the repository is empty.

Never overwrite existing working functionality without justification.

### Rule 2 — Implement the actual functionality

Every implemented feature must work end to end.

For example, creating a listing must involve:

1. Frontend form validation.
2. Backend request validation.
3. Authentication.
4. Authorization.
5. Database persistence.
6. API response handling.
7. Frontend state updates.
8. Error and success feedback.

A button that only changes local React state is not a completed backend feature.

### Rule 3 — No fabricated data or results

Use seed data only for development and demonstration.

Clearly distinguish seed data from real application data.

Never fabricate:

- API responses.
- Database records.
- Test results.
- Coverage percentages.
- Cache hit statistics.
- Deployment status.
- User activity.
- Successful authentication.

### Rule 4 — Test every phase

Each phase must include:

- Implementation.
- Automated tests appropriate to the phase.
- Manual verification instructions.
- Updated documentation.
- A clear acceptance checklist.
- A final evaluation report.

Do not declare a phase complete if its acceptance criteria are failing.

### Rule 5 — Preserve Git history

Every phase must be independently reviewable.

Do not rewrite previous phase commits.

Do not force-push.

Do not automatically push to GitHub without explicit authorization.

Prepare the repository so the developer can review and push the completed phase.

### Rule 6 — Protect secrets

Never commit:

- `.env` files containing real values.
- Database credentials.
- JWT secrets.
- Cloudinary API secrets.
- Redis credentials.
- Private keys.
- Real user passwords.

Use `.env.example` with placeholders.

### Rule 7 — No unnecessary technologies

Use the technology stack defined in this document.

Do not introduce additional frameworks, databases, state-management libraries or backend architectures without approval.

### Rule 8 — Explain significant decisions

For every important architectural or database decision, explain:

- What was chosen.
- Why it was chosen.
- What alternatives were considered.
- What consequences the choice has.

### Rule 9 — Individual development

This is an individual project.

Keep the architecture manageable for one developer.

Do not introduce microservices, Kubernetes or unnecessary distributed infrastructure.

### Rule 10 — Stop after each phase

At the end of every phase:

1. Run the required tests.
2. Review the changed files.
3. Update the documentation.
4. Generate the phase evaluation report.
5. Provide GitHub commit instructions.
6. Stop and wait for approval.

Do not automatically start the next phase.

---

# PART 2 — COMPLETE TECHNOLOGY STACK

## 4. Mandatory technology stack

Use the following stack throughout the project.

### Frontend

| Technology | Purpose |
|---|---|
| React | Component-based user interface |
| TypeScript | Type safety |
| Vite | Frontend development and build |
| Tailwind CSS | Styling and responsive layouts |
| shadcn/ui | Reusable UI components |
| React Router | Application routing |
| TanStack Query | Server-state management |
| Zustand | Client-side state |
| Axios | HTTP communication |
| React Hook Form | Form management |
| Zod | Client-side validation |
| Recharts | Admin analytics |
| Socket.IO Client | Real-time communication |
| Lucide React | Icons |

Use React Context only for lightweight concerns such as authentication context where appropriate. Do not introduce Redux.

### Backend

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | REST API framework |
| TypeScript | Backend type safety |
| Mongoose | MongoDB object modeling |
| Zod | Server-side validation |
| bcrypt | Password hashing |
| JWT | Authentication |
| Cookie-parser | Cookie handling |
| Socket.IO | Real-time communication |
| Multer | File upload handling |
| Helmet | HTTP security headers |
| express-rate-limit | API rate limiting |
| Morgan | HTTP request logging |
| Swagger / OpenAPI | API documentation |

### Database and external services

| Technology | Purpose |
|---|---|
| MongoDB Atlas | Primary database |
| Redis / Upstash | Caching and rate-limit storage |
| Cloudinary | Image storage |
| Vercel | Frontend deployment |
| Railway | Backend deployment |
| GitHub | Source control |
| GitHub Actions | CI/CD |
| Docker | Containerisation |
| Docker Compose | Local development infrastructure |
| Vitest | Testing |
| Supertest | Backend API testing |
| Testing Library | Frontend component testing |

### Important implementation decisions

- Use TypeScript for both frontend and backend.
- Use MongoDB and Mongoose, not SQL or Prisma.
- Use REST APIs for standard application operations.
- Use Socket.IO for real-time messaging and notifications.
- Use Redis for caching and distributed rate limiting.
- Use Cloudinary for image storage.
- Use a modular monolith architecture.
- Use npm workspaces to manage the frontend and backend.
- Use a single repository.
- Use environment variables for all external credentials.

Do not use Python, FastAPI, Django, Next.js, PostgreSQL, Firebase or Supabase for this project.

---

# PART 3 — PRODUCT REQUIREMENTS

## 5. User roles

### Student

A student can:

- Register and log in.
- Manage their profile.
- Create marketplace listings.
- Create lost and found reports.
- Browse and search listings.
- Submit ownership claims.
- Review claims on their own listings.
- Start conversations.
- Send and receive messages.
- Receive notifications.
- Report suspicious listings.
- Manage their own listings.

### Administrator

An administrator can:

- View platform statistics.
- Manage user accounts.
- Suspend and reactivate users.
- Moderate listings.
- Review reports.
- Review claim-related disputes.
- View platform activity.
- Monitor operational errors and system health.

Students must not access administrator functionality through direct API requests.

Administrator permissions must be enforced by the backend.

Do not create a public administrator registration route.

Use a controlled development seed script to create the initial administrator account.

## 6. Main product modules

### Module A — Authentication

Implement:

- Registration.
- Login.
- Logout.
- Session restoration.
- Protected routes.
- Role-based authorization.
- Profile management.
- Account suspension handling.

### Module B — Campus marketplace

Implement:

- Create listing.
- Edit listing.
- Delete listing.
- Browse listings.
- Search listings.
- Filter by category and type.
- Sort by newest or price.
- Pagination.
- Listing details.
- Listing status management.
- Multiple photographs per listing.

### Module C — Lost and Found

Implement:

- Report lost item.
- Report found item.
- View lost and found listings.
- Search for matching items.
- Submit ownership claim.
- Review claim.
- Approve or reject claim.
- Mark item as recovered.
- Track claim history.

### Module D — Messaging

Implement:

- Conversation creation.
- Private messaging.
- Message history.
- Online/offline presence.
- Unread message count.
- Message read status.
- Real-time message delivery.

### Module E — Notifications

Implement:

- New message notifications.
- Claim submission notifications.
- Claim decision notifications.
- Listing status notifications.
- Moderation notifications.
- Mark notification as read.

### Module F — Administrator dashboard

Implement:

- Total users.
- Active users.
- Total listings.
- Active listings.
- Lost and found statistics.
- Completed listings.
- Pending claims.
- Pending reports.
- User management.
- Listing moderation.
- Reports management.

### Module G — Platform infrastructure

Implement:

- Redis caching.
- Cache invalidation.
- Distributed rate limiting.
- Cloud image storage.
- Automated testing.
- API documentation.
- Docker configuration.
- CI/CD.
- Deployment.

---

# PART 4 — DATABASE AND ARCHITECTURE

## 7. Database collections

Create the following eight principal collections.

### Users

Fields:

- `_id`
- `name`
- `email`
- `passwordHash`
- `role`
- `avatar`
- `status`
- `createdAt`
- `updatedAt`

Constraints:

- Email must be unique.
- Password must be stored as a hash.
- Role must be `STUDENT` or `ADMIN`.
- Status must be `ACTIVE` or `SUSPENDED`.

### Listings

Fields:

- `_id`
- `title`
- `description`
- `price`
- `type`
- `categoryId`
- `ownerId`
- `images`
- `condition`
- `status`
- `location`
- `createdAt`
- `updatedAt`

Types:

- `SELL`
- `LOST`
- `FOUND`
- `FREE`

Statuses:

- `DRAFT`
- `PENDING`
- `ACTIVE`
- `RESERVED`
- `COMPLETED`
- `REJECTED`

### Categories

Fields:

- `_id`
- `name`
- `slug`
- `description`
- `createdAt`

### Claims

Fields:

- `_id`
- `listingId`
- `claimantId`
- `description`
- `evidence`
- `status`
- `reviewedBy`
- `reviewedAt`
- `createdAt`

### Conversations

Fields:

- `_id`
- `participants`
- `listingId`
- `lastMessage`
- `updatedAt`

### Messages

Fields:

- `_id`
- `conversationId`
- `senderId`
- `content`
- `readAt`
- `createdAt`

### Notifications

Fields:

- `_id`
- `userId`
- `type`
- `title`
- `message`
- `relatedResourceId`
- `readAt`
- `createdAt`

### Reports

Fields:

- `_id`
- `reporterId`
- `listingId`
- `reason`
- `description`
- `status`
- `reviewedBy`
- `reviewedAt`
- `createdAt`

## 8. Database relationships

Implement the following relationships:

- One user can create many listings.
- One user can submit many claims.
- One listing can receive multiple claims.
- One category can contain many listings.
- One conversation can contain many messages.
- One user can participate in multiple conversations.
- One user can receive many notifications.
- One listing can receive multiple reports.

Use Mongoose references where appropriate.

Use embedded subdocuments for tightly related data such as listing images.

Avoid unnecessarily embedding large message histories in conversation documents.

## 9. Indexing requirements

Create indexes for:

- Unique user email.
- Listing status.
- Listing type.
- Listing category.
- Listing owner.
- Listing creation date.
- Listing title and description text search.
- Claim listing and claimant.
- Conversation participants.
- Message conversation and creation date.
- Notification user and creation date.

Use compound indexes where they support actual query patterns.

Do not add indexes without a documented query or performance reason.

## 10. Backend architecture

Use a modular monolith.

Backend request flow:

`Request → Rate Limiter → Authentication → Authorization → Validation → Controller → Service → Model → Database`

Controllers must remain thin.

Business logic belongs in services.

Database access belongs in the service or repository layer.

Validation belongs in dedicated schemas.

Error handling must be centralized.

The Socket.IO server must use the same authentication and authorization rules as the REST API.

## 11. Frontend architecture

Use feature-based organization.

Each feature should contain its own:

- Components.
- Hooks.
- API services.
- Validation schemas.
- Types.
- Pages.

Use TanStack Query for data received from the backend.

Use Zustand for lightweight client-side state.

Do not duplicate server data in Zustand unnecessarily.

---

# PART 5 — TEN-PHASE IMPLEMENTATION PLAN

Each phase is a separate GitHub evaluation checkpoint.

Each phase must result in a working, testable application.

## PHASE 1 — Repository Foundation and Application Architecture

**GitHub checkpoint:** `phase-01-foundation`

### Objective

Create the complete development foundation for CampusLoop.

### Requirements

1. Inspect the repository.
2. Initialize npm workspaces.
3. Configure the React frontend.
4. Configure the Express backend.
5. Configure TypeScript.
6. Configure ESLint and Prettier.
7. Configure environment variables.
8. Create the initial folder structure.
9. Configure MongoDB connection.
10. Create a basic health-check API.
11. Configure frontend-to-backend communication.
12. Create the initial responsive layout.
13. Create the README.
14. Create `.env.example`.
15. Configure `.gitignore`.

### Expected files

- `package.json`
- `client/package.json`
- `server/package.json`
- `client/`
- `server/`
- `.env.example`
- `.gitignore`
- `README.md`
- `docs/architecture.md`

### Acceptance criteria

- Frontend starts successfully.
- Backend starts successfully.
- TypeScript compilation succeeds.
- Frontend can call the backend health endpoint.
- MongoDB connection is configured.
- Environment variables are not committed.
- The repository has a clean initial structure.

### Git commit

`feat(phase-01): establish campusloop foundation`

### Stop condition

Do not start authentication until the foundation is verified.

---

## PHASE 2 — Authentication, User Profiles and Authorization

**GitHub checkpoint:** `phase-02-authentication`

### Objective

Implement a secure authentication system.

### Requirements

1. Create the User model.
2. Implement registration.
3. Implement login.
4. Implement logout.
5. Hash passwords using bcrypt.
6. Implement JWT authentication.
7. Use secure httpOnly cookies.
8. Implement session restoration.
9. Create protected routes.
10. Implement student/admin roles.
11. Implement profile management.
12. Create the development admin seed script.
13. Implement authentication error handling.
14. Add login rate limiting.
15. Create authentication tests.

### Acceptance criteria

- Registration creates a valid user.
- Duplicate emails are rejected.
- Passwords are hashed.
- Login returns a valid authenticated session.
- Logout invalidates the session.
- Protected APIs reject unauthenticated requests.
- Students cannot access admin endpoints.
- Suspended users cannot access protected functionality.
- Authentication tests pass.

### Git commit

`feat(phase-02): implement authentication and authorization`

### Stop condition

Do not start the marketplace until authentication is secure and tested.

---

## PHASE 3 — Marketplace Backend and Database

**GitHub checkpoint:** `phase-03-marketplace-api`

### Objective

Implement the complete marketplace backend.

### Requirements

1. Create the Category model.
2. Create the Listing model.
3. Implement listing CRUD.
4. Implement listing ownership checks.
5. Implement categories.
6. Implement search.
7. Implement filtering.
8. Implement sorting.
9. Implement pagination.
10. Implement listing status transitions.
11. Add database indexes.
12. Add server-side validation.
13. Add API documentation.
14. Write API tests.

### Acceptance criteria

- Authenticated users can create listings.
- Users can modify only their own listings.
- Users can delete only their own listings.
- Search and filters work.
- Pagination works.
- Invalid data is rejected.
- Listing status transitions are validated.
- API tests pass.

### Git commit

`feat(phase-03): implement marketplace backend`

### Stop condition

Do not start marketplace UI integration until the API works independently.

---

## PHASE 4 — Marketplace Frontend and Cloudinary Uploads

**GitHub checkpoint:** `phase-04-marketplace-ui`

### Objective

Build the complete student marketplace interface.

### Requirements

1. Create the marketplace landing page.
2. Create listing cards.
3. Create listing details.
4. Create listing forms.
5. Create category filters.
6. Implement search and pagination.
7. Create listing edit and delete flows.
8. Implement image uploads.
9. Integrate Cloudinary.
10. Implement loading states.
11. Implement empty states.
12. Implement error states.
13. Implement responsive layouts.
14. Add frontend tests.

### Acceptance criteria

- Users can create listings from the UI.
- Listings persist in MongoDB.
- Uploaded images are stored in Cloudinary.
- Images display correctly.
- Search and filters work.
- Listing ownership is respected.
- UI is responsive.
- Loading and error states work.

### Git commit

`feat(phase-04): implement marketplace frontend`

### Stop condition

Do not start Lost and Found until the marketplace works end to end.

---

## PHASE 5 — Lost and Found and Ownership Claims

**GitHub checkpoint:** `phase-05-lost-found`

### Objective

Implement the complete Lost and Found workflow.

### Requirements

1. Create lost item listings.
2. Create found item listings.
3. Create the Claims model.
4. Implement claim submission.
5. Implement claim review.
6. Implement claim approval.
7. Implement claim rejection.
8. Implement item recovery.
9. Implement claim history.
10. Implement claim notifications.
11. Add authorization checks.
12. Add tests.

### Acceptance criteria

- Students can report lost items.
- Students can report found items.
- Students can submit claims.
- Listing owners can review claims.
- Unauthorized users cannot review claims.
- Approved claims update the item status correctly.
- Claims persist in MongoDB.
- Tests pass.

### Git commit

`feat(phase-05): implement lost and found workflow`

### Stop condition

Do not start real-time messaging until the claim workflow is complete.

---

## PHASE 6 — Real-Time Messaging and Notifications

**GitHub checkpoint:** `phase-06-realtime`

### Objective

Implement private real-time communication.

### Requirements

1. Create the Conversation model.
2. Create the Message model.
3. Create the Notification model.
4. Configure Socket.IO.
5. Implement authenticated socket connections.
6. Implement private conversation rooms.
7. Implement message sending.
8. Implement message history.
9. Implement online/offline presence.
10. Implement unread message counts.
11. Implement read receipts.
12. Implement real-time notifications.
13. Implement socket authorization.
14. Add tests.

### Acceptance criteria

- Users can start conversations.
- Messages persist in MongoDB.
- Messages appear without page refresh.
- Users cannot join unauthorized conversations.
- Message history loads correctly.
- Notifications work.
- Read status works.
- Two browser sessions can demonstrate live messaging.

### Git commit

`feat(phase-06): implement realtime messaging`

### Stop condition

Do not start Redis caching until real-time communication is stable.

---

## PHASE 7 — Redis Caching and Distributed Rate Limiting

**GitHub checkpoint:** `phase-07-redis`

### Objective

Implement meaningful Redis-based infrastructure.

### Requirements

1. Configure Redis.
2. Create a reusable Redis client.
3. Implement listing cache.
4. Implement category cache.
5. Implement dashboard statistics cache.
6. Implement cache expiration.
7. Implement cache invalidation.
8. Implement cache hit/miss metrics.
9. Configure Redis-backed rate limiting.
10. Apply rate limits to sensitive routes.
11. Implement HTTP 429 responses.
12. Add tests.

### Acceptance criteria

- Repeated listing requests can use cached data.
- Cache expiration works.
- Listing changes invalidate the relevant cache.
- Rate limits work across backend instances using Redis storage.
- Excess requests return HTTP 429.
- Cache behavior can be demonstrated.
- Redis failures do not expose secrets or crash the application unexpectedly.

### Git commit

`feat(phase-07): implement redis caching and rate limiting`

### Stop condition

Do not start the admin dashboard until Redis functionality is verified.

---

## PHASE 8 — Admin Dashboard, Reports and Analytics

**GitHub checkpoint:** `phase-08-admin-dashboard`

### Objective

Implement the complete administrator interface.

### Requirements

1. Create administrator layout.
2. Create user management.
3. Implement user suspension.
4. Implement listing moderation.
5. Create reports management.
6. Implement report submission.
7. Implement report review.
8. Create analytics endpoints.
9. Create analytics charts.
10. Add filters and pagination.
11. Implement admin authorization.
12. Add tests.

### Acceptance criteria

- Admin can access the dashboard.
- Student cannot access admin APIs.
- Admin can moderate listings.
- Admin can manage user accounts.
- Admin can review reports.
- Analytics reflect database records.
- Charts display actual API data.
- Tests pass.

### Git commit

`feat(phase-08): implement admin dashboard and analytics`

### Stop condition

Do not begin final hardening until all major product modules are complete.

---

## PHASE 9 — Security, Testing and Production Hardening

**GitHub checkpoint:** `phase-09-hardening`

### Objective

Prepare CampusLoop for reliable deployment.

### Requirements

1. Review authentication security.
2. Review authorization checks.
3. Review input validation.
4. Review file upload validation.
5. Review API rate limiting.
6. Add automated backend tests.
7. Add frontend tests.
8. Add integration tests.
9. Generate test coverage reports.
10. Configure structured logging.
11. Configure error tracking if feasible.
12. Add Dockerfiles.
13. Add Docker Compose.
14. Configure GitHub Actions.
15. Add CI checks.
16. Review environment variable handling.
17. Update API documentation.
18. Review performance and database indexes.

### Acceptance criteria

- Critical authentication and authorization tests pass.
- Core API integration tests pass.
- No real secrets are committed.
- Docker configuration works.
- CI checks run successfully.
- Error handling is consistent.
- Coverage is measured accurately.
- No critical unresolved security issue is knowingly left in the application.

### Git commit

`feat(phase-09): harden security and testing`

### Stop condition

Do not declare the application production-ready until the deployment phase succeeds.

---

## PHASE 10 — Deployment, Documentation and Final Evaluation

**GitHub checkpoint:** `phase-10-final`

### Objective

Deploy and finalize the complete CampusLoop application.

### Requirements

1. Deploy frontend to Vercel.
2. Deploy backend to Railway.
3. Configure MongoDB Atlas.
4. Configure Redis.
5. Configure Cloudinary.
6. Configure production environment variables.
7. Configure CORS.
8. Configure HTTPS.
9. Verify WebSocket connections.
10. Verify authentication in production.
11. Verify listing creation in production.
12. Verify image uploads in production.
13. Verify messaging in production.
14. Verify caching and rate limiting.
15. Verify admin functionality.
16. Create the final README.
17. Create architecture diagrams.
18. Create database diagrams.
19. Prepare the presentation.
20. Prepare demo accounts.
21. Create the final evaluation report.

### Acceptance criteria

- Frontend is publicly accessible.
- Backend is publicly accessible.
- Database connectivity works.
- Authentication works in production.
- Listing creation works in production.
- Image uploads work in production.
- Real-time messaging works in production.
- Redis functionality works in production.
- Admin functionality works in production.
- CI checks pass.
- Documentation is complete.
- No real secrets are present in the repository.

### Git commit

`feat(phase-10): deploy and finalize campusloop`

### Final deliverable

A complete, deployed and demonstrable CampusLoop application with source code, documentation, tests and a presentation.

---

# PART 6 — GITHUB EVALUATION SYSTEM

## 12. Ten evaluation checkpoints

Maintain the following GitHub milestone structure:

| Phase | GitHub milestone | Evaluation focus |
|---|---|---|
| 1 | Foundation | Architecture and setup |
| 2 | Authentication | Security and authorization |
| 3 | Marketplace API | Backend and database |
| 4 | Marketplace UI | Full-stack integration |
| 5 | Lost & Found | Business logic |
| 6 | Real-time | Socket.IO and messaging |
| 7 | Redis | Caching and rate limiting |
| 8 | Admin | Analytics and moderation |
| 9 | Hardening | Testing and security |
| 10 | Deployment | Final application |

Each phase should have:

- One milestone.
- One evaluation report.
- One acceptance checklist.
- One GitHub-ready commit.
- One working application state.

Create a GitHub release only when a phase has been reviewed and approved.

## 13. Git workflow

Use the following workflow:

1. Start from the current approved branch.
2. Create a phase-specific branch.
3. Implement the current phase.
4. Run tests and lint checks.
5. Review the Git diff.
6. Update documentation.
7. Prepare a commit.
8. Push the phase branch.
9. Open a pull request or merge after review.
10. Record the evaluation result.
11. Proceed only after approval.

Suggested branch names:

- `phase/01-foundation`
- `phase/02-authentication`
- `phase/03-marketplace-api`
- `phase/04-marketplace-ui`
- `phase/05-lost-found`
- `phase/06-realtime`
- `phase/07-redis`
- `phase/08-admin`
- `phase/09-hardening`
- `phase/10-deployment`

Do not force-push or rewrite previous phase history.

If the repository already contains work, preserve it and continue from the existing state.

---

# PART 7 — FINAL ACCEPTANCE REQUIREMENTS

## 14. Global quality requirements

These requirements apply to the entire project.

### Functional

- All major features must work end to end.
- All data must persist correctly.
- Authentication and authorization must work.
- API errors must be handled.
- Loading states must be visible.
- Empty states must be visible.
- Form validation must be implemented.

### Technical

- TypeScript must be used throughout.
- Code must be modular.
- Backend business logic must be separated from controllers.
- Database relationships must be documented.
- APIs must be documented.
- Tests must be maintained.
- Git history must remain understandable.

### Security

- Passwords must be hashed.
- Authentication cookies must be secure.
- Role checks must be server-side.
- File uploads must be validated.
- Secrets must not be committed.
- CORS must be configured.
- Sensitive APIs must be rate-limited.

### User experience

- Responsive desktop interface.
- Responsive mobile interface.
- Consistent visual design.
- Accessible forms.
- Clear error messages.
- Clear success messages.
- Functional navigation.

### Deployment

- Public frontend.
- Public backend.
- Production database.
- Production Redis.
- Cloud image storage.
- Working WebSocket connections.
- Valid environment configuration.
- Successful production smoke tests.

---

# PART 8 — INSTRUCTIONS FOR ANTIGRAVITY AT THE END OF EACH PHASE

## 15. Mandatory phase completion report

At the end of each phase, generate a report using the following format.

### Phase evaluation report

**Phase:**  
**Status:** Complete / Incomplete / Blocked

**1. Implemented functionality**

List the features completed in this phase.

**2. Files changed**

List the important files created, modified or removed.

**3. Architecture changes**

Explain any architectural or database changes.

**4. Tests executed**

List the tests that were actually run.

**5. Test results**

Report actual results, including failures.

**6. Acceptance criteria**

Mark each criterion as passed, failed or blocked.

**7. Known issues**

List unresolved issues and their severity.

**8. GitHub status**

Provide the current branch, commit hash if available, and recommended commit message.

**9. Next phase**

Identify the next phase, but do not begin it.

**10. Evaluation request**

Ask the developer to review and approve the completed phase.

Do not mark a phase complete merely because the code has been generated.

---

# PART 9 — FINAL OPERATING INSTRUCTION

## 16. How to use this document

This document is the permanent reference for CampusLoop.

At the start of each development session:

1. Read this document.
2. Inspect the current GitHub repository.
3. Identify the last approved phase.
4. Review the last evaluation report.
5. Confirm the current phase.
6. Implement only the current phase.
7. Run tests.
8. Prepare the evaluation report.
9. Stop for approval.

If the developer requests changes to a previously completed phase, implement the changes without breaking later phases.

If the developer requests a new feature, determine which phase it belongs to and explain its impact on the existing architecture.

If a requirement is ambiguous, ask one focused clarification question instead of making a major architectural assumption.

**The final goal is not merely to generate code. The goal is to deliver a complete, reliable, maintainable and demonstrable full-stack application that can be evaluated phase by phase and defended confidently during the final presentation and viva.**
