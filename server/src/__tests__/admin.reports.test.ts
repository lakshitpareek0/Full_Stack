import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../app.js';
import { User } from '../modules/users/user.model.js';
import { Listing } from '../modules/listings/listing.model.js';
import { Category } from '../modules/categories/category.model.js';
import { Report } from '../modules/reports/report.model.js';

describe('Admin Dashboard, Reports & Analytics Integration Tests', () => {
  let mongoServer: MongoMemoryServer;
  let app: any;
  let studentToken: string;
  let studentId: string;
  let adminToken: string;
  let adminId: string;
  let testListingId: string;
  let testReportId: string;

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
    app = createApp();

    // Register Student
    const studentRes = await request(app).post('/api/v1/auth/register').send({
      name: 'Sam Student',
      email: 'sam.student@campus.edu',
      password: 'Password123!',
    });
    studentToken = studentRes.headers['set-cookie'][0].split(';')[0].split('=')[1];
    studentId = studentRes.body.data.user.id;

    // Register Admin
    const adminRes = await request(app).post('/api/v1/auth/register').send({
      name: 'System Admin',
      email: 'admin.dashboard@campus.edu',
      password: 'Password123!',
    });
    adminToken = adminRes.headers['set-cookie'][0].split(';')[0].split('=')[1];
    adminId = adminRes.body.data.user.id;

    // Promote to Admin
    await User.findByIdAndUpdate(adminId, { role: 'ADMIN' });

    // Seed Category & Listing
    const category = await Category.create({
      name: 'Campus Electronics',
      slug: 'campus-electronics',
    });

    const listing = await Listing.create({
      title: 'Spam Listing to Report',
      description: 'Misleading description containing prohibited items.',
      price: 10,
      type: 'SELL',
      condition: 'FAIR',
      status: 'ACTIVE',
      categoryId: category._id,
      ownerId: new mongoose.Types.ObjectId(studentId),
      location: 'Student Union',
    });
    testListingId = listing._id.toString();
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  it('POST /api/v1/reports rejects unauthenticated requests (HTTP 401)', async () => {
    const res = await request(app).post('/api/v1/reports').send({
      targetType: 'LISTING',
      targetId: testListingId,
      reason: 'Prohibited contents',
    });
    expect(res.status).toBe(401);
  });

  it('POST /api/v1/reports allows student to submit a report', async () => {
    const res = await request(app)
      .post('/api/v1/reports')
      .set('Cookie', `token=${studentToken}`)
      .send({
        targetType: 'LISTING',
        targetId: testListingId,
        reason: 'Misleading price and inappropriate tags',
        details: 'The item advertised is not permitted under campus regulations.',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data._id).toBeDefined();
    testReportId = res.body.data._id;
  });

  it('GET /api/v1/reports rejects student requests (HTTP 403 Forbidden)', async () => {
    const res = await request(app)
      .get('/api/v1/reports')
      .set('Cookie', `token=${studentToken}`);

    expect(res.status).toBe(403);
  });

  it('GET /api/v1/reports allows administrator to list incoming reports', async () => {
    const res = await request(app)
      .get('/api/v1/reports')
      .set('Cookie', `token=${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThanOrEqual(1);
    expect(res.body.data[0].status).toBe('PENDING');
  });

  it('PATCH /api/v1/reports/:id/resolve allows administrator to resolve a report', async () => {
    const res = await request(app)
      .patch(`/api/v1/reports/${testReportId}/resolve`)
      .set('Cookie', `token=${adminToken}`)
      .send({
        status: 'RESOLVED',
        resolutionNotes: 'Listing moderated and warning issued to student.',
      });

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('RESOLVED');
    expect(res.body.data.resolutionNotes).toContain('warning issued');
  });

  it('GET /api/v1/admin/analytics rejects student requests (HTTP 403 Forbidden)', async () => {
    const res = await request(app)
      .get('/api/v1/admin/analytics')
      .set('Cookie', `token=${studentToken}`);

    expect(res.status).toBe(403);
  });

  it('GET /api/v1/admin/analytics returns comprehensive database aggregations to administrator', async () => {
    const res = await request(app)
      .get('/api/v1/admin/analytics?fresh=true')
      .set('Cookie', `token=${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.users.total).toBeGreaterThanOrEqual(2);
    expect(res.body.data.listings.total).toBeGreaterThanOrEqual(1);
    expect(res.body.data.reports.total).toBeGreaterThanOrEqual(1);
    expect(res.body.data.recentActivityTimeline.length).toBe(7);
  });
});
