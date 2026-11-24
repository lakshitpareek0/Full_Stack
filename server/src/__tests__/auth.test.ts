import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import { createApp } from '../app.js';
import { db } from '../config/database.js';
import { User } from '../modules/users/user.model.js';

describe('Authentication Module Integration Tests', () => {
  let mongoServer: MongoMemoryServer;
  const app = createApp();

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await db.connect({ uri: mongoServer.getUri(), maxRetries: 1 });
  }, 30000);

  afterAll(async () => {
    await db.disconnect();
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  const testUser = {
    name: 'Alice Student',
    email: 'alice@campus.edu',
    password: 'Password@123',
  };

  it('POST /api/v1/auth/register creates a new student user and returns JWT + cookie', async () => {
    const res = await request(app).post('/api/v1/auth/register').send(testUser);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user).toBeDefined();
    expect(res.body.data.user.email).toBe(testUser.email);
    expect(res.body.data.user.role).toBe('STUDENT');
    expect(res.body.data.user.status).toBe('ACTIVE');
    expect(res.body.data.token).toBeDefined();

    // Verify password is NOT exposed in response
    expect(res.body.data.user.passwordHash).toBeUndefined();

    // Verify cookie was set
    const cookies = res.headers['set-cookie'];
    expect(cookies).toBeDefined();
    expect(cookies[0]).toMatch(/token=/);
    expect(cookies[0]).toMatch(/HttpOnly/i);

    // Verify password in DB is actually hashed
    const dbUser = await User.findOne({ email: testUser.email }).select('+passwordHash');
    expect(dbUser).toBeDefined();
    expect(dbUser!.passwordHash).not.toBe(testUser.password);
    expect(dbUser!.passwordHash.startsWith('$2')).toBe(true);
  });

  it('POST /api/v1/auth/register rejects duplicate email address with 409 Conflict', async () => {
    const res = await request(app).post('/api/v1/auth/register').send(testUser);
    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
    expect(res.body.error.message).toMatch(/already exists/i);
  });

  it('POST /api/v1/auth/register rejects invalid email or short password', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      name: 'Bob',
      email: 'not-an-email',
      password: '123',
    });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('POST /api/v1/auth/login succeeds with valid credentials', async () => {
    const res = await request(app).post('/api/v1/auth/login').send({
      email: testUser.email,
      password: testUser.password,
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe(testUser.email);
    expect(res.body.data.token).toBeDefined();
    expect(res.headers['set-cookie']).toBeDefined();
  });

  it('POST /api/v1/auth/login rejects incorrect password with 401', async () => {
    const res = await request(app).post('/api/v1/auth/login').send({
      email: testUser.email,
      password: 'WrongPassword!',
    });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.error.message).toMatch(/Invalid email or password/i);
  });

  it('POST /api/v1/auth/login rejects non-existent email with 401', async () => {
    const res = await request(app).post('/api/v1/auth/login').send({
      email: 'nobody@campus.edu',
      password: 'Password@123',
    });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('GET /api/v1/auth/me returns current session user when authenticated with cookie', async () => {
    // First login to get cookie
    const loginRes = await request(app).post('/api/v1/auth/login').send({
      email: testUser.email,
      password: testUser.password,
    });
    const cookie = loginRes.headers['set-cookie'];

    const res = await request(app).get('/api/v1/auth/me').set('Cookie', cookie);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe(testUser.email);
  });

  it('GET /api/v1/auth/me works with Authorization Bearer header', async () => {
    const loginRes = await request(app).post('/api/v1/auth/login').send({
      email: testUser.email,
      password: testUser.password,
    });
    const token = loginRes.body.data.token;

    const res = await request(app).get('/api/v1/auth/me').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe(testUser.email);
  });

  it('GET /api/v1/auth/me rejects unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/v1/auth/me');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('POST /api/v1/auth/logout clears auth cookie', async () => {
    const res = await request(app).post('/api/v1/auth/logout');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    const cookies = res.headers['set-cookie'];
    expect(cookies[0]).toMatch(/token=;/);
  });

  it('Suspended user cannot login (HTTP 403)', async () => {
    // Create suspended user
    await User.create({
      name: 'Suspended Sam',
      email: 'sam@campus.edu',
      passwordHash: await bcrypt.hash('Sam@12345', 10),
      role: 'STUDENT',
      status: 'SUSPENDED',
    });

    const res = await request(app).post('/api/v1/auth/login').send({
      email: 'sam@campus.edu',
      password: 'Sam@12345',
    });

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
    expect(res.body.error.message).toMatch(/suspended/i);
  });
});
