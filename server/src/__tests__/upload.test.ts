import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import bcrypt from 'bcrypt';
import { createApp } from '../app.js';
import { db } from '../config/database.js';
import { User } from '../modules/users/user.model.js';
import { AuthService } from '../modules/auth/auth.service.js';

describe('Image Upload API Integration Tests', () => {
  let mongoServer: MongoMemoryServer;
  const app = createApp();
  let studentToken: string;

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await db.connect({ uri: mongoServer.getUri(), maxRetries: 1 });

    const user = await User.create({
      name: 'Uploader Student',
      email: 'uploader@campus.edu',
      passwordHash: await bcrypt.hash('Password@123', 10),
      role: 'STUDENT',
      status: 'ACTIVE',
    });
    studentToken = AuthService.generateToken(user);
  }, 30000);

  afterAll(async () => {
    await db.disconnect();
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  it('POST /api/v1/upload/single rejects unauthenticated requests (HTTP 401)', async () => {
    const res = await request(app)
      .post('/api/v1/upload/single')
      .attach('image', Buffer.from('fake image content'), 'test.jpg');

    expect(res.status).toBe(401);
  });

  it('POST /api/v1/upload/single rejects non-image file formats (HTTP 400)', async () => {
    const res = await request(app)
      .post('/api/v1/upload/single')
      .set('Authorization', `Bearer ${studentToken}`)
      .attach('image', Buffer.from('console.log("not an image")'), 'script.js');

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('POST /api/v1/upload/single succeeds with valid image file', async () => {
    // 1x1 transparent PNG buffer
    const pngBuffer = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      'base64',
    );

    const res = await request(app)
      .post('/api/v1/upload/single')
      .set('Authorization', `Bearer ${studentToken}`)
      .attach('image', pngBuffer, 'sample.png');

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.url).toBeDefined();
    expect(typeof res.body.data.url).toBe('string');
  });

  it('POST /api/v1/upload/multiple uploads multiple image files', async () => {
    const pngBuffer = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      'base64',
    );

    const res = await request(app)
      .post('/api/v1/upload/multiple')
      .set('Authorization', `Bearer ${studentToken}`)
      .attach('images', pngBuffer, 'img1.png')
      .attach('images', pngBuffer, 'img2.png');

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data.urls)).toBe(true);
    expect(res.body.data.urls.length).toBe(2);
  });
});
