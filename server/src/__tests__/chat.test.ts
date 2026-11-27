import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../app.js';
import { User } from '../modules/users/user.model.js';
import { Conversation } from '../modules/chat/conversation.model.js';
import { Message } from '../modules/chat/message.model.js';

describe('Real-Time Messaging API Integration Tests', () => {
  let mongoServer: MongoMemoryServer;
  let app: any;
  let student1Token: string;
  let student1Id: string;
  let student2Token: string;
  let student2Id: string;
  let student3Token: string;
  let student3Id: string;

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.connect(uri);
    app = createApp();

    // Register Student 1
    const res1 = await request(app).post('/api/v1/auth/register').send({
      name: 'Alice Student',
      email: 'alice.chat@campus.edu',
      password: 'Password123!',
    });
    student1Token = res1.headers['set-cookie'][0].split(';')[0].split('=')[1];
    student1Id = res1.body.data.user.id;

    // Register Student 2
    const res2 = await request(app).post('/api/v1/auth/register').send({
      name: 'Bob Student',
      email: 'bob.chat@campus.edu',
      password: 'Password123!',
    });
    student2Token = res2.headers['set-cookie'][0].split(';')[0].split('=')[1];
    student2Id = res2.body.data.user.id;

    // Register Student 3 (Third party)
    const res3 = await request(app).post('/api/v1/auth/register').send({
      name: 'Charlie Student',
      email: 'charlie.chat@campus.edu',
      password: 'Password123!',
    });
    student3Token = res3.headers['set-cookie'][0].split(';')[0].split('=')[1];
    student3Id = res3.body.data.user.id;
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  let testConversationId: string;

  it('POST /api/v1/chat/conversations rejects unauthenticated requests (HTTP 401)', async () => {
    const res = await request(app).post('/api/v1/chat/conversations').send({
      recipientId: student2Id,
    });
    expect(res.status).toBe(401);
  });

  it('POST /api/v1/chat/conversations rejects conversation with oneself (HTTP 400)', async () => {
    const res = await request(app)
      .post('/api/v1/chat/conversations')
      .set('Cookie', `token=${student1Token}`)
      .send({ recipientId: student1Id });

    expect(res.status).toBe(400);
    expect(res.body.error?.message || res.body.message).toMatch(/yourself/i);
  });

  it('POST /api/v1/chat/conversations creates a conversation between two students', async () => {
    const res = await request(app)
      .post('/api/v1/chat/conversations')
      .set('Cookie', `token=${student1Token}`)
      .send({ recipientId: student2Id });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data._id).toBeDefined();
    testConversationId = res.body.data._id;
  });

  it('GET /api/v1/chat/conversations returns user conversations', async () => {
    const res = await request(app)
      .get('/api/v1/chat/conversations')
      .set('Cookie', `token=${student1Token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThanOrEqual(1);
    expect(res.body.data[0]._id).toBe(testConversationId);
  });

  it('POST /api/v1/chat/conversations/:id/messages sends a message', async () => {
    const res = await request(app)
      .post(`/api/v1/chat/conversations/${testConversationId}/messages`)
      .set('Cookie', `token=${student1Token}`)
      .send({ content: 'Hey Bob, is the textbook still available?' });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.content).toBe('Hey Bob, is the textbook still available?');
    expect(res.body.data.senderId._id).toBe(student1Id);
  });

  it('GET /api/v1/chat/conversations/:id/messages returns conversation messages', async () => {
    const res = await request(app)
      .get(`/api/v1/chat/conversations/${testConversationId}/messages`)
      .set('Cookie', `token=${student2Token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(1);
    expect(res.body.data[0].content).toBe('Hey Bob, is the textbook still available?');
  });

  it('GET /api/v1/chat/conversations/:id/messages rejects unauthorized third-party user (HTTP 403)', async () => {
    const res = await request(app)
      .get(`/api/v1/chat/conversations/${testConversationId}/messages`)
      .set('Cookie', `token=${student3Token}`);

    expect(res.status).toBe(403);
  });

  it('PATCH /api/v1/chat/conversations/:id/read marks messages as read', async () => {
    const res = await request(app)
      .patch(`/api/v1/chat/conversations/${testConversationId}/read`)
      .set('Cookie', `token=${student2Token}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);

    // Verify unread count was cleared
    const updatedConv = await Conversation.findById(testConversationId);
    expect(updatedConv?.unreadCounts.get(student2Id)).toBe(0);
  });
});
