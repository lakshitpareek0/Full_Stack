import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../app.js';
import { cacheService } from '../config/redis.js';

describe('Redis Caching & Distributed Rate Limiting Integration Tests', () => {
  let mongoServer: MongoMemoryServer;
  let app: any;

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
    app = createApp();
  });

  afterAll(async () => {
    await cacheService.disconnect();
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  it('can set, retrieve, and delete cached items with TTL', async () => {
    await cacheService.set('test:key:1', { test: 'value1' }, 10);
    const cached = await cacheService.get<{ test: string }>('test:key:1');
    expect(cached).toEqual({ test: 'value1' });

    await cacheService.del('test:key:1');
    const afterDel = await cacheService.get('test:key:1');
    expect(afterDel).toBeNull();
  });

  it('invalidates multiple keys matching a common prefix', async () => {
    await cacheService.set('prefix:1', 'val1', 60);
    await cacheService.set('prefix:2', 'val2', 60);
    await cacheService.set('other:1', 'val3', 60);

    await cacheService.delPrefix('prefix:');

    expect(await cacheService.get('prefix:1')).toBeNull();
    expect(await cacheService.get('prefix:2')).toBeNull();
    expect(await cacheService.get('other:1')).toBe('val3');
  });

  it('tracks cache metrics including hits, misses, and ratio', async () => {
    await cacheService.set('metrics:hit', 'ok', 60);
    await cacheService.get('metrics:hit'); // Hit
    await cacheService.get('metrics:miss:nonexistent'); // Miss

    const metrics = cacheService.getMetrics();
    expect(metrics.hits).toBeGreaterThan(0);
    expect(metrics.misses).toBeGreaterThan(0);
    expect(metrics.hitRatio).toBeGreaterThan(0);
  });

  it('distributed rate limiter permits requests within configured threshold and attaches rate limit headers', async () => {
    const res1 = await request(app).get('/api/v1/health/rate-limit-test');
    expect(res1.status).toBe(200);
    expect(res1.headers['x-ratelimit-limit']).toBe('2');
    expect(res1.headers['x-ratelimit-remaining']).toBe('1');

    const res2 = await request(app).get('/api/v1/health/rate-limit-test');
    expect(res2.status).toBe(200);
    expect(res2.headers['x-ratelimit-remaining']).toBe('0');
  });

  it('distributed rate limiter rejects excess requests with HTTP 429 and Retry-After header', async () => {
    const res3 = await request(app).get('/api/v1/health/rate-limit-test');
    expect(res3.status).toBe(429);
    expect(res3.body.success).toBe(false);
    expect(res3.headers['retry-after']).toBeDefined();
    expect(res3.body.error?.message).toMatch(/too many requests/i);
  });

  it('GET /api/v1/health includes cache metrics status in diagnostics', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.data.cache).toBeDefined();
    expect(res.body.data.cache.hits).toBeGreaterThanOrEqual(0);
  });
});
