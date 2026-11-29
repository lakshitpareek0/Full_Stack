import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../app.js';

describe('Security, Testing & Hardening Verification Tests', () => {
  let mongoServer: MongoMemoryServer;
  let app: any;

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
    app = createApp();
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  it('verifies Helmet security headers are attached to API responses', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-frame-options'] || res.headers['content-security-policy']).toBeDefined();
  });

  it('rejects malformed registration payloads with strict validation', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      name: '',
      email: 'not-an-email',
      password: 'short',
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('ensures session cookie is issued with httpOnly protection', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      name: 'Security Test Student',
      email: 'security.student@campus.edu',
      password: 'Password123!',
    });

    expect(res.status).toBe(201);
    const setCookie = res.headers['set-cookie'];
    expect(setCookie).toBeDefined();
    const tokenCookie = setCookie.find((c: string) => c.startsWith('token='));
    expect(tokenCookie).toBeDefined();
    expect(tokenCookie).toMatch(/httponly/i);
  });

  it('handles 404 routes gracefully with structured JSON without exposing server internals', async () => {
    const res = await request(app).get('/api/v1/unknown-endpoint-for-hardening');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toBeDefined();
    expect(res.body.stack).toBeUndefined();
  });
});
