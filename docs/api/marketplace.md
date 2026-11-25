# Marketplace & Categories API Reference

Base URL: `/api/v1`

---

## 1. Categories API (`/api/v1/categories`)

### 1.1 List Categories
- **Endpoint:** `GET /categories`
- **Access:** Public
- **Response (200 OK):**
```json
{
  "success": true,
  "message": "Categories fetched successfully",
  "data": {
    "categories": [
      {
        "_id": "6747ff...",
        "name": "Textbooks & Academics",
        "slug": "textbooks-academics",
        "description": "Course books and study guides",
        "createdAt": "2026-11-28T12:00:00.000Z"
      }
    ]
  }
}
```

### 1.2 Get Category by ID
- **Endpoint:** `GET /categories/:id`
- **Access:** Public
- **Response (200 OK):** Returns single category object.

### 1.3 Create Category (Admin Only)
- **Endpoint:** `POST /categories`
- **Access:** Protected (`ADMIN` only)
- **Request Body:**
```json
{
  "name": "Bikes & Scooters",
  "slug": "bikes-scooters",
  "description": "Bicycles and campus transportation"
}
```
- **Response (201 Created):** Created category document.

---

## 2. Listings API (`/api/v1/listings`)

### 2.1 Browse & Search Listings (Paginated)
- **Endpoint:** `GET /listings`
- **Access:** Public
- **Query Parameters:**
  - `page` (number, default: 1): Page number.
  - `limit` (number, default: 12, max: 50): Items per page.
  - `search` (string, optional): Full-text search on title and description.
  - `type` (enum, optional): `SELL` | `LOST` | `FOUND` | `FREE`.
  - `categoryId` (ObjectId, optional): Filter by category.
  - `condition` (enum, optional): `NEW` | `LIKE_NEW` | `GOOD` | `FAIR` | `POOR`.
  - `minPrice` (number, optional): Minimum price filter.
  - `maxPrice` (number, optional): Maximum price filter.
  - `sortBy` (enum, default: `newest`): `newest` | `oldest` | `price_asc` | `price_desc`.
  - `status` (enum, optional, default: `ACTIVE`): `DRAFT` | `PENDING` | `ACTIVE` | `RESERVED` | `COMPLETED` | `REJECTED`.
- **Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "listings": [
      {
        "_id": "6748a...",
        "title": "Calculus Early Transcendentals",
        "description": "Hardcover textbook in like-new condition.",
        "price": 45,
        "type": "SELL",
        "condition": "LIKE_NEW",
        "status": "ACTIVE",
        "location": "North Campus Library",
        "images": ["https://images.unsplash.com/..."],
        "categoryId": { "_id": "...", "name": "Textbooks & Academics", "slug": "textbooks-academics" },
        "ownerId": { "_id": "...", "name": "Alice Student", "avatar": "" },
        "createdAt": "2026-11-28T12:00:00.000Z"
      }
    ],
    "pagination": {
      "total": 42,
      "page": 1,
      "limit": 12,
      "totalPages": 4,
      "hasNextPage": true,
      "hasPrevPage": false
    }
  }
}
```

### 2.2 Get Listing Details
- **Endpoint:** `GET /listings/:id`
- **Access:** Public
- **Response (200 OK):** Listing document with populated `ownerId` and `categoryId`.

### 2.3 Get Current User's Listings
- **Endpoint:** `GET /listings/my`
- **Access:** Protected (Authenticated student)
- **Response (200 OK):** Array of listings owned by the caller.

### 2.4 Create Listing
- **Endpoint:** `POST /listings`
- **Access:** Protected (Authenticated student or admin)
- **Request Body:**
```json
{
  "title": "TI-84 Plus Graphing Calculator",
  "description": "Mint condition with original charging cable.",
  "price": 60,
  "type": "SELL",
  "categoryId": "6747ff...",
  "condition": "LIKE_NEW",
  "location": "Student Union",
  "images": ["https://example.com/photo1.jpg"]
}
```
- **Response (201 Created):** Created listing document.

### 2.5 Update Listing
- **Endpoint:** `PATCH /listings/:id`
- **Access:** Protected (Owner or `ADMIN`)
- **Note:** Returns `403 Forbidden` if attempted by any other student.

### 2.6 Delete Listing
- **Endpoint:** `DELETE /listings/:id`
- **Access:** Protected (Owner or `ADMIN`)
- **Note:** Returns `403 Forbidden` if attempted by any other student.

### 2.7 Update Listing Status
- **Endpoint:** `PATCH /listings/:id/status`
- **Access:** Protected (Owner or `ADMIN`)
- **Request Body:**
```json
{
  "status": "RESERVED"
}
```
- **Allowed Transitions for Owners:**
  - `ACTIVE` → `RESERVED` | `COMPLETED` | `DRAFT`
  - `RESERVED` → `ACTIVE` | `COMPLETED`
  - `DRAFT` → `ACTIVE`
- **Note:** Returns `400 Bad Request` if an invalid state transition is attempted (e.g. `COMPLETED` → `DRAFT`).
