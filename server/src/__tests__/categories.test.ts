import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import bcrypt from 'bcrypt';
import { createApp } from '../app.js';
import { db } from '../config/database.js';
import { User } from '../modules/users/user.model.js';
import { AuthService } from '../modules/auth/auth.service.js';

describe('Categories API Integration Tests', () => {
  let mongoServer: MongoMemoryServer;
  const app = createApp();

  let studentToken: string;
  let adminToken: string;

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await db.connect({ uri: mongoServer.getUri(), maxRetries: 1 });

    const studentUser = await User.create({
      name: 'Category Student',
      email: 'student.cat@campus.edu',
      passwordHash: await bcrypt.hash('Student@123', 10),
      role: 'STUDENT',
      status: 'ACTIVE',
    });
    studentToken = AuthService.generateToken(studentUser);

    const adminUser = await User.create({
      name: 'Category Admin',
      email: 'admin.cat@campus.edu',
      passwordHash: await bcrypt.hash('Admin@123', 10),
      role: 'ADMIN',
      status: 'ACTIVE',
    });
    adminToken = AuthService.generateToken(adminUser);
  }, 30000);

  afterAll(async () => {
    await db.disconnect();
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  it('GET /api/v1/categories is publicly accessible and returns list', async () => {
    const res = await request(app).get('/api/v1/categories');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data.categories)).toBe(true);
  });

  it('POST /api/v1/categories rejects unauthenticated requests (HTTP 401)', async () => {
    const res = await request(app).post('/api/v1/categories').send({
      name: 'Textbooks',
      description: 'Course books',
    });
    expect(res.status).toBe(401);
  });

  it('POST /api/v1/categories rejects student requests (HTTP 403 Forbidden)', async () => {
    const res = await request(app)
      .post('/api/v1/categories')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        name: 'Textbooks',
        description: 'Course books',
      });
    expect(res.status).toBe(403);
  });

  it('POST /api/v1/categories succeeds for administrator', async () => {
    const res = await request(app)
      .post('/api/v1/categories')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Electronics',
        slug: 'electronics',
        description: 'Laptops and gadgets',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.category.name).toBe('Electronics');
    expect(res.body.data.category.slug).toBe('electronics');
  });

  it('POST /api/v1/categories rejects duplicate category name (HTTP 409 Conflict)', async () => {
    const res = await request(app)
      .post('/api/v1/categories')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Electronics',
        description: 'Duplicate',
      });

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
  });
});
