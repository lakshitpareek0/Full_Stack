import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import { createApp } from '../app.js';
import { db } from '../config/database.js';
import { User } from '../modules/users/user.model.js';
import { Category } from '../modules/categories/category.model.js';
import { AuthService } from '../modules/auth/auth.service.js';

describe('Marketplace Listings API Integration Tests', () => {
  let mongoServer: MongoMemoryServer;
  const app = createApp();

  let userA: any;
  let userB: any;
  let admin: any;
  let tokenA: string;
  let tokenB: string;
  let adminToken: string;
  let categoryId: string;
  let testListingId: string;

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await db.connect({ uri: mongoServer.getUri(), maxRetries: 1 });

    userA = await User.create({
      name: 'Seller Alice',
      email: 'alice.seller@campus.edu',
      passwordHash: await bcrypt.hash('Password@123', 10),
      role: 'STUDENT',
      status: 'ACTIVE',
    });
    tokenA = AuthService.generateToken(userA);

    userB = await User.create({
      name: 'Buyer Bob',
      email: 'bob.buyer@campus.edu',
      passwordHash: await bcrypt.hash('Password@123', 10),
      role: 'STUDENT',
      status: 'ACTIVE',
    });
    tokenB = AuthService.generateToken(userB);

    admin = await User.create({
      name: 'Marketplace Admin',
      email: 'admin.market@campus.edu',
      passwordHash: await bcrypt.hash('Admin@123', 10),
      role: 'ADMIN',
      status: 'ACTIVE',
    });
    adminToken = AuthService.generateToken(admin);

    const category = await Category.create({
      name: 'Academics & Books',
      slug: 'academics-books',
      description: 'Textbooks and notes',
    });
    categoryId = category._id.toString();
  }, 30000);

  afterAll(async () => {
    await db.disconnect();
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  it('POST /api/v1/listings rejects unauthenticated requests (HTTP 401)', async () => {
    const res = await request(app).post('/api/v1/listings').send({
      title: 'Chemistry 101 Book',
      description: 'Used textbook for chemistry',
      price: 25,
      categoryId,
    });
    expect(res.status).toBe(401);
  });

  it('POST /api/v1/listings rejects invalid data (e.g. negative price, short description)', async () => {
    const res = await request(app)
      .post('/api/v1/listings')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        title: 'Hi',
        description: 'Short',
        price: -10,
        categoryId,
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('POST /api/v1/listings rejects non-existent category ID (HTTP 404)', async () => {
    const fakeCatId = new mongoose.Types.ObjectId().toString();
    const res = await request(app)
      .post('/api/v1/listings')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        title: 'Valid Title Here',
        description: 'Valid description that has more than 10 characters',
        price: 30,
        categoryId: fakeCatId,
      });

    expect(res.status).toBe(404);
  });

  it('POST /api/v1/listings creates a listing successfully for authenticated student', async () => {
    const res = await request(app)
      .post('/api/v1/listings')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        title: 'Calculus Early Transcendentals',
        description: 'Standard math textbook in good condition with minor notes.',
        price: 50,
        type: 'SELL',
        condition: 'GOOD',
        location: 'Math Library',
        categoryId,
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.listing.title).toBe('Calculus Early Transcendentals');
    expect(res.body.data.listing.status).toBe('ACTIVE');
    expect(res.body.data.listing.ownerId._id).toBe(userA._id.toString());

    testListingId = res.body.data.listing._id;
  });

  it('GET /api/v1/listings returns paginated listings', async () => {
    const res = await request(app).get('/api/v1/listings?page=1&limit=10');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data.listings)).toBe(true);
    expect(res.body.data.pagination).toBeDefined();
    expect(res.body.data.pagination.page).toBe(1);
    expect(res.body.data.pagination.total).toBeGreaterThanOrEqual(1);
  });

  it('GET /api/v1/listings/:id returns listing details with populated relations', async () => {
    const res = await request(app).get(`/api/v1/listings/${testListingId}`);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.listing.title).toBe('Calculus Early Transcendentals');
    expect(res.body.data.listing.ownerId.name).toBe('Seller Alice');
    expect(res.body.data.listing.categoryId.name).toBe('Academics & Books');
  });

  it('GET /api/v1/listings/my returns only authenticated user listings', async () => {
    const res = await request(app)
      .get('/api/v1/listings/my')
      .set('Authorization', `Bearer ${tokenA}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.listings.length).toBeGreaterThanOrEqual(1);
    expect(res.body.data.listings[0].title).toBe('Calculus Early Transcendentals');
  });

  it('PATCH /api/v1/listings/:id allows owner to update their listing', async () => {
    const res = await request(app)
      .patch(`/api/v1/listings/${testListingId}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        price: 45,
        title: 'Calculus Early Transcendentals - 9th Edition',
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.listing.price).toBe(45);
    expect(res.body.data.listing.title).toBe('Calculus Early Transcendentals - 9th Edition');
  });

  it('PATCH /api/v1/listings/:id REJECTS non-owner modification (HTTP 403 Forbidden)', async () => {
    const res = await request(app)
      .patch(`/api/v1/listings/${testListingId}`)
      .set('Authorization', `Bearer ${tokenB}`)
      .send({
        price: 10,
      });

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
    expect(res.body.error.message).toMatch(/permission/i);
  });

  it('DELETE /api/v1/listings/:id REJECTS non-owner deletion (HTTP 403 Forbidden)', async () => {
    const res = await request(app)
      .delete(`/api/v1/listings/${testListingId}`)
      .set('Authorization', `Bearer ${tokenB}`);

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });

  it('PATCH /api/v1/listings/:id/status allows valid status transitions', async () => {
    // ACTIVE -> RESERVED
    const res1 = await request(app)
      .patch(`/api/v1/listings/${testListingId}/status`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ status: 'RESERVED' });
    expect(res1.status).toBe(200);
    expect(res1.body.data.listing.status).toBe('RESERVED');

    // RESERVED -> COMPLETED
    const res2 = await request(app)
      .patch(`/api/v1/listings/${testListingId}/status`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ status: 'COMPLETED' });
    expect(res2.status).toBe(200);
    expect(res2.body.data.listing.status).toBe('COMPLETED');
  });

  it('PATCH /api/v1/listings/:id/status REJECTS invalid status transition (HTTP 400)', async () => {
    // COMPLETED -> DRAFT is invalid
    const res = await request(app)
      .patch(`/api/v1/listings/${testListingId}/status`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ status: 'DRAFT' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.message).toMatch(/Invalid status transition/i);
  });

  it('DELETE /api/v1/listings/:id allows owner or admin to delete listing', async () => {
    // Admin can delete any listing
    const res = await request(app)
      .delete(`/api/v1/listings/${testListingId}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);

    // Verify it is gone
    const checkRes = await request(app).get(`/api/v1/listings/${testListingId}`);
    expect(checkRes.status).toBe(404);
  });
});
