import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';

describe('Health API Endpoints', () => {
  const app = createApp();

  it('GET /health returns health details with UP or DEGRADED status', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toBeDefined();
    expect(res.body.data.version).toBe('1.0.0');
    expect(['UP', 'DEGRADED']).toContain(res.body.data.status);
    expect(res.body.data.database).toBeDefined();
  });

  it('GET /api/v1/health returns versioned health details', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.uptimeSeconds).toBeGreaterThanOrEqual(0);
  });

  it('GET /api/v1/health/ping returns pong message', async () => {
    const res = await request(app).get('/api/v1/health/ping');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.ping).toBe('pong');
  });

  it('GET /non-existent-route returns 404 with structured error', async () => {
    const res = await request(app).get('/non-existent-route');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });
});
