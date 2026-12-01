import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import bcrypt from 'bcrypt';
import { createApp } from '../app.js';
import { db } from '../config/database.js';
import { User } from '../modules/users/user.model.js';
import { Category } from '../modules/categories/category.model.js';
import { Listing } from '../modules/listings/listing.model.js';
import { AuthService } from '../modules/auth/auth.service.js';

describe('Lost & Found Claims & Notifications Integration Tests', () => {
  let mongoServer: MongoMemoryServer;
  const app = createApp();

  let finder: any;
  let claimantA: any;
  let claimantB: any;
  let unauthorizedStudent: any;
  let finderToken: string;
  let claimantAToken: string;
  let claimantBToken: string;
  let unauthorizedToken: string;
  let foundListingId: string;
  let claimAId: string;

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await db.connect({ uri: mongoServer.getUri(), maxRetries: 1 });

    finder = await User.create({
      name: 'Finder Fred',
      email: 'finder@campus.edu',
      passwordHash: await bcrypt.hash('Password@123', 10),
      role: 'STUDENT',
      status: 'ACTIVE',
    });
    finderToken = AuthService.generateToken(finder);

    claimantA = await User.create({
      name: 'Owner Olivia',
      email: 'olivia@campus.edu',
      passwordHash: await bcrypt.hash('Password@123', 10),
      role: 'STUDENT',
      status: 'ACTIVE',
    });
    claimantAToken = AuthService.generateToken(claimantA);

    claimantB = await User.create({
      name: 'Claimant Charlie',
      email: 'charlie@campus.edu',
      passwordHash: await bcrypt.hash('Password@123', 10),
      role: 'STUDENT',
      status: 'ACTIVE',
    });
    claimantBToken = AuthService.generateToken(claimantB);

    unauthorizedStudent = await User.create({
      name: 'Random Student',
      email: 'random@campus.edu',
      passwordHash: await bcrypt.hash('Password@123', 10),
      role: 'STUDENT',
      status: 'ACTIVE',
    });
    unauthorizedToken = AuthService.generateToken(unauthorizedStudent);

    const category = await Category.create({
      name: 'Lost Belongings',
      slug: 'lost-belongings',
      description: 'Lost and found items',
    });

    const listing = await Listing.create({
      title: 'Found: Black Apple AirPods Pro 2 Case',
      description: 'Found on 2nd floor library study desk near window. Has a small scratch on bottom.',
      price: 0,
      type: 'FOUND',
      condition: 'GOOD',
      status: 'ACTIVE',
      categoryId: category._id,
      ownerId: finder._id,
      location: 'Main Library 2nd Floor',
    });
    foundListingId = listing._id.toString();
  }, 30000);

  afterAll(async () => {
    await db.disconnect();
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  it('POST /api/v1/claims rejects unauthenticated requests (HTTP 401)', async () => {
    const res = await request(app).post('/api/v1/claims').send({
      listingId: foundListingId,
      description: 'This is my airpods case that I lost yesterday.',
    });
    expect(res.status).toBe(401);
  });

  it('POST /api/v1/claims rejects owner claiming their own item (HTTP 400)', async () => {
    const res = await request(app)
      .post('/api/v1/claims')
      .set('Authorization', `Bearer ${finderToken}`)
      .send({
        listingId: foundListingId,
        description: 'Trying to claim my own found item.',
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.message).toMatch(/cannot submit an ownership claim on your own/i);
  });

  it('POST /api/v1/claims rejects descriptions shorter than 10 characters (HTTP 400)', async () => {
    const res = await request(app)
      .post('/api/v1/claims')
      .set('Authorization', `Bearer ${claimantAToken}`)
      .send({
        listingId: foundListingId,
        description: 'Mine',
      });

    expect(res.status).toBe(400);
  });

  it('POST /api/v1/claims succeeds for a legitimate claimant and generates owner notification', async () => {
    const res = await request(app)
      .post('/api/v1/claims')
      .set('Authorization', `Bearer ${claimantAToken}`)
      .send({
        listingId: foundListingId,
        description: 'I lost these AirPods yesterday afternoon. The left earbud has serial ending in 98A.',
        evidence: ['https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c'],
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.claim.status).toBe('PENDING');
    expect(res.body.data.claim.listingId._id).toBe(foundListingId);
    claimAId = res.body.data.claim._id;

    // Verify notification was sent to finder
    const notifRes = await request(app)
      .get('/api/v1/notifications')
      .set('Authorization', `Bearer ${finderToken}`);
    expect(notifRes.status).toBe(200);
    expect(notifRes.body.data.notifications.length).toBeGreaterThanOrEqual(1);
    expect(notifRes.body.data.notifications[0].type).toBe('CLAIM_SUBMISSION');
  });

  it('shows a submitted claim to the finder and admin and keeps it out of unrelated inboxes', async () => {
    const admin = await User.create({
      name: 'Claims Administrator',
      email: 'claims-admin@campus.edu',
      passwordHash: claimantA.passwordHash,
      role: 'ADMIN',
      status: 'ACTIVE',
    });
    for (const token of [finderToken, AuthService.generateToken(admin)]) {
      const res = await request(app).get('/api/v1/claims/incoming').auth(token, { type: 'bearer' });
      expect(res.status).toBe(200);
      expect(res.body.data.claims).toEqual(expect.arrayContaining([expect.objectContaining({
        _id: claimAId,
        status: 'PENDING',
        claimantId: expect.objectContaining({ name: claimantA.name }),
        listingId: expect.objectContaining({ _id: foundListingId }),
      })]));
    }
    const other = await request(app).get('/api/v1/claims/incoming').auth(unauthorizedToken, { type: 'bearer' });
    expect(other.status).toBe(200);
    expect(other.body.data.claims).toEqual([]);
  });

  it('POST /api/v1/claims rejects duplicate pending claim by same claimant (HTTP 409)', async () => {
    const res = await request(app)
      .post('/api/v1/claims')
      .set('Authorization', `Bearer ${claimantAToken}`)
      .send({
        listingId: foundListingId,
        description: 'Submitting another claim attempt.',
      });

    expect(res.status).toBe(409);
    expect(res.body.error.message).toMatch(/already have a pending claim/i);
  });

  it('GET /api/v1/claims/listing/:id rejects unauthorized student (HTTP 403 Forbidden)', async () => {
    const res = await request(app)
      .get(`/api/v1/claims/listing/${foundListingId}`)
      .set('Authorization', `Bearer ${unauthorizedToken}`);

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });

  it('GET /api/v1/claims/listing/:id allows finder to review all incoming claims', async () => {
    // Also submit a second claim from claimantB
    await request(app)
      .post('/api/v1/claims')
      .set('Authorization', `Bearer ${claimantBToken}`)
      .send({
        listingId: foundListingId,
        description: 'These might be mine, I left a black case in the library.',
      });

    const res = await request(app)
      .get(`/api/v1/claims/listing/${foundListingId}`)
      .set('Authorization', `Bearer ${finderToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.claims.length).toBe(2);
  });

  it('PATCH /api/v1/claims/:id/review rejects unauthorized student decision (HTTP 403)', async () => {
    const res = await request(app)
      .patch(`/api/v1/claims/${claimAId}/review`)
      .set('Authorization', `Bearer ${unauthorizedToken}`)
      .send({ status: 'APPROVED' });

    expect(res.status).toBe(403);
  });

  it('PATCH /api/v1/claims/:id/review allows listing owner to approve a claim, updating listing to COMPLETED', async () => {
    const res = await request(app)
      .patch(`/api/v1/claims/${claimAId}/review`)
      .set('Authorization', `Bearer ${finderToken}`)
      .send({
        status: 'APPROVED',
        feedback: 'Serial number verified. Let us meet at library reception.',
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.claim.status).toBe('APPROVED');

    // Verify listing is now COMPLETED
    const listingCheck = await Listing.findById(foundListingId);
    expect(listingCheck!.status).toBe('COMPLETED');

    // Verify claimant received approval notification
    const claimantNotifs = await request(app)
      .get('/api/v1/notifications')
      .set('Authorization', `Bearer ${claimantAToken}`);
    expect(claimantNotifs.body.data.notifications[0].type).toBe('CLAIM_APPROVED');
  });

  it('GET /api/v1/claims/my returns the claims history of the claimant', async () => {
    const res = await request(app)
      .get('/api/v1/claims/my')
      .set('Authorization', `Bearer ${claimantAToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.claims.length).toBeGreaterThanOrEqual(1);
    expect(res.body.data.claims[0].status).toBe('APPROVED');
  });

  it('PATCH /api/v1/notifications/mark-all-read marks all user notifications as read', async () => {
    const res = await request(app)
      .patch('/api/v1/notifications/mark-all-read')
      .set('Authorization', `Bearer ${claimantAToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);

    const checkRes = await request(app)
      .get('/api/v1/notifications')
      .set('Authorization', `Bearer ${claimantAToken}`);
    expect(checkRes.body.data.notifications.every((n: any) => n.readAt !== null)).toBe(true);
  });
});
