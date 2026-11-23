import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import { db } from '../config/database.js';
import { createApp } from '../app.js';

describe('MongoDB Connectivity and Live Health Verification', () => {
  let mongoServer: MongoMemoryServer;
  const app = createApp();

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await db.connect({ uri, maxRetries: 1 });
  }, 30000);

  afterAll(async () => {
    await db.disconnect();
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  it('connects to MongoDB successfully and updates database status', () => {
    const status = db.getStatus();
    expect(status.connected).toBe(true);
    expect(status.readyState).toBe(1);
    expect(status.stateDescription).toBe('connected');
    expect(mongoose.connection.readyState).toBe(1);
  });

  it('GET /api/v1/health reports database as connected with UP status', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('UP');
    expect(res.body.data.database.connected).toBe(true);
    expect(res.body.data.database.status).toBe('connected');
  });

  it('can perform basic database ping operation', async () => {
    const adminDb = mongoose.connection.db?.admin();
    const pingResult = await adminDb?.ping();
    expect(pingResult).toBeDefined();
    expect(pingResult?.ok).toBe(1);
  });
});
