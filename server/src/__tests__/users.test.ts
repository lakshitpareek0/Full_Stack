import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import bcrypt from 'bcrypt';
import { createApp } from '../app.js';
import { db } from '../config/database.js';
import { User } from '../modules/users/user.model.js';
import { AuthService } from '../modules/auth/auth.service.js';
import { seedAdmin } from '../scripts/seedAdmin.js';

describe('Users & Role Authorization Integration Tests', () => {
  let mongoServer: MongoMemoryServer;
  const app = createApp();

  let studentToken: string;
  let adminToken: string;
  let studentUser: any;
  let adminUser: any;

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await db.connect({ uri: mongoServer.getUri(), maxRetries: 1 });

    // Seed admin
    await seedAdmin();
    adminUser = await User.findOne({ email: 'admin@campusloop.edu' });
    adminToken = AuthService.generateToken(adminUser!);

    // Create student
    studentUser = await User.create({
      name: 'Regular Student',
      email: 'student@campus.edu',
      passwordHash: await bcrypt.hash('Student@123', 10),
      role: 'STUDENT',
      status: 'ACTIVE',
    });
    studentToken = AuthService.generateToken(studentUser);
  }, 30000);

  afterAll(async () => {
    await db.disconnect();
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  it('GET /api/v1/users/profile returns authenticated user profile', async () => {
    const res = await request(app)
      .get('/api/v1/users/profile')
      .set('Authorization', `Bearer ${studentToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.profile.email).toBe('student@campus.edu');
    expect(res.body.data.profile.role).toBe('STUDENT');
  });

  it('PATCH /api/v1/users/profile updates user profile', async () => {
    const res = await request(app)
      .patch('/api/v1/users/profile')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        name: 'Updated Student Name',
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.profile.name).toBe('Updated Student Name');
  });

  it('POST /api/v1/users/change-password changes user password and allows login with new password', async () => {
    const res = await request(app)
      .post('/api/v1/users/change-password')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        currentPassword: 'Student@123',
        newPassword: 'BrandNewPassword@2026',
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);

    // Verify login with new password works
    const loginRes = await request(app).post('/api/v1/auth/login').send({
      email: 'student@campus.edu',
      password: 'BrandNewPassword@2026',
    });
    expect(loginRes.status).toBe(200);
  });

  it('Student CANNOT access administrator endpoints (HTTP 403 Forbidden)', async () => {
    const res = await request(app)
      .get('/api/v1/users')
      .set('Authorization', `Bearer ${studentToken}`);

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
    expect(res.body.error.message).toMatch(/forbidden/i);
  });

  it('Administrator CAN access administrator endpoints (GET /api/v1/users)', async () => {
    const res = await request(app)
      .get('/api/v1/users')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data.users)).toBe(true);
    expect(res.body.data.users.length).toBeGreaterThanOrEqual(2);
  });

  it('Administrator can suspend a student user (PATCH /api/v1/users/:id/status)', async () => {
    const res = await request(app)
      .patch(`/api/v1/users/${studentUser._id}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'SUSPENDED' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.status).toBe('SUSPENDED');

    // Suspended student now cannot access protected endpoints
    const protectedRes = await request(app)
      .get('/api/v1/users/profile')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(protectedRes.status).toBe(403);
    expect(protectedRes.body.error.message).toMatch(/suspended/i);
  });

  it('Administrator CANNOT suspend an administrator account', async () => {
    const res = await request(app)
      .patch(`/api/v1/users/${adminUser._id}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'SUSPENDED' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.message).toMatch(/Cannot suspend an administrator account/i);
  });
});
