# CampusLoop — Phase 3: Marketplace Backend & Database

## 1. Overview and Objectives

Phase 3 delivers the complete, production-grade backend for the **CampusLoop Marketplace** module.

Key deliverables implemented:
- **Category Model & API (`modules/categories/`):** Full category taxonomy with name, unique slug generation, public discovery, and administrator-guarded category creation.
- **Listing Model & Schemas (`modules/listings/`):** Comprehensive Mongoose schema supporting multiple listing types (`SELL`, `LOST`, `FOUND`, `FREE`), price validation, multiple images, conditions, locations, and lifecycle statuses.
- **Database Indexing:** Compound indexes on `{ status, type, categoryId, createdAt }` and full-text compound text indexes on `{ title: 'text', description: 'text' }`.
- **Search, Filtering, Sorting & Pagination:**
  - Server-side full-text search with regex and text score ranking.
  - Multi-attribute filtering (category, listing type, item condition, price boundaries).
  - Multi-mode sorting (newest, oldest, price ascending, price descending).
  - Page-based pagination with complete metadata (`total`, `page`, `limit`, `totalPages`, `hasNextPage`, `hasPrevPage`).
- **Strict Ownership Checks:** Enforced at the service layer so students can modify or delete only their own listings, while platform administrators maintain oversight.
- **Lifecycle Status Transitions:** Validated state machine for listing statuses (`ACTIVE` → `RESERVED` → `COMPLETED`), preventing illegal transitions.
- **Development Marketplace Seeder:** CLI script (`npm run seed:marketplace --workspace=server`) seeding categories and sample items.
- **API Documentation:** Created [`docs/api/marketplace.md`](file:///Users/admin/Desktop/campus_loop/docs/api/marketplace.md).
- **Automated Tests:** 18 new automated integration tests covering categories and listings; all 45 total tests passing across client and server.

---

## 2. Database Schema Details

### Categories Collection
```typescript
{
  _id: ObjectId,
  name: string,        // Unique, min 2, max 60
  slug: string,        // Unique, lowercase, hyphenated
  description: string, // Max 200
  createdAt: Date
}
```

### Listings Collection
```typescript
{
  _id: ObjectId,
  title: string,                   // Required, min 3, max 100
  description: string,             // Required, min 10, max 2000
  price: number,                   // Required, min 0
  type: 'SELL' | 'LOST' | 'FOUND' | 'FREE', // Default: 'SELL'
  categoryId: ObjectId,            // Reference to Category
  ownerId: ObjectId,               // Reference to User
  images: string[],                // Up to 10 image URLs
  condition: 'NEW' | 'LIKE_NEW' | 'GOOD' | 'FAIR' | 'POOR', // Default: 'GOOD'
  status: 'DRAFT' | 'PENDING' | 'ACTIVE' | 'RESERVED' | 'COMPLETED' | 'REJECTED', // Default: 'ACTIVE'
  location: string,                // Default: 'Main Campus'
  createdAt: Date,
  updatedAt: Date
}
```

---

## 3. Acceptance Criteria Verification

| Acceptance Criterion | Result | Verification Details |
|---|:---:|---|
| Authenticated users can create listings | **Passed** | Verified in `listings.test.ts` via `POST /api/v1/listings` |
| Users can modify only their own listings | **Passed** | Non-owner student update rejected with `403 Forbidden` |
| Users can delete only their own listings | **Passed** | Non-owner student deletion rejected with `403 Forbidden` |
| Search and filters work | **Passed** | Full-text search index and type/category/price filters verified |
| Pagination works | **Passed** | Correct `page`, `limit`, `total`, and page slice verification |
| Invalid data is rejected | **Passed** | Negative prices, missing titles, short descriptions rejected with `400` |
| Listing status transitions are validated | **Passed** | Valid transitions succeed; invalid transitions return `400 Bad Request` |
| API tests pass | **Passed** | 44 backend tests + 1 frontend test passing (45 total) |
