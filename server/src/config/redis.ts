import { Redis } from 'ioredis';
import { env } from './env.js';

export interface CacheMetrics {
  hits: number;
  misses: number;
  writes: number;
  invalidations: number;
  connected: boolean;
  hitRatio: number;
}

class RedisCacheService {
  private client: Redis | null = null;
  private isConnected = false;
  private memoryFallback = new Map<string, { value: any; expiry: number }>();
  private metrics = {
    hits: 0,
    misses: 0,
    writes: 0,
    invalidations: 0,
  };

  constructor() {
    this.init();
  }

  private init() {
    if (env.NODE_ENV === 'test') {
      // In test environment, use memory fallback directly for reliability and isolation
      this.isConnected = false;
      return;
    }

    try {
      this.client = new Redis(env.REDIS_URL, {
        lazyConnect: true,
        maxRetriesPerRequest: 1,
        enableOfflineQueue: false,
        connectTimeout: 2000,
        retryStrategy: () => null, // Don't hang during retries if Redis isn't running
      });

      this.client.connect().then(() => {
        this.isConnected = true;
        console.log('✅ Connected to Redis cache cluster');
      }).catch((err) => {
        this.isConnected = false;
        console.warn(`[Redis] Server unavailable (${err.message}). Using memory fallback.`);
      });

      this.client.on('error', () => {
        this.isConnected = false;
      });

      this.client.on('close', () => {
        this.isConnected = false;
      });
    } catch {
      this.isConnected = false;
    }
  }

  async get<T>(key: string): Promise<T | null> {
    if (this.isConnected && this.client) {
      try {
        const data = await this.client.get(key);
        if (data !== null) {
          this.metrics.hits++;
          return JSON.parse(data) as T;
        }
        this.metrics.misses++;
        return null;
      } catch {
        // Fall back to memory
      }
    }

    const item = this.memoryFallback.get(key);
    if (!item) {
      this.metrics.misses++;
      return null;
    }

    if (Date.now() > item.expiry) {
      this.memoryFallback.delete(key);
      this.metrics.misses++;
      return null;
    }

    this.metrics.hits++;
    return item.value as T;
  }

  async set(key: string, value: any, ttlSeconds: number = 60): Promise<void> {
    this.metrics.writes++;
    const serialized = JSON.stringify(value);

    if (this.isConnected && this.client) {
      try {
        await this.client.set(key, serialized, 'EX', ttlSeconds);
        return;
      } catch {
        // Fall back to memory
      }
    }

    this.memoryFallback.set(key, {
      value,
      expiry: Date.now() + ttlSeconds * 1000,
    });
  }

  async del(key: string): Promise<void> {
    this.metrics.invalidations++;
    if (this.isConnected && this.client) {
      try {
        await this.client.del(key);
      } catch {
        // Ignored
      }
    }
    this.memoryFallback.delete(key);
  }

  async delPrefix(prefix: string): Promise<void> {
    this.metrics.invalidations++;
    if (this.isConnected && this.client) {
      try {
        const keys = await this.client.keys(`${prefix}*`);
        if (keys.length > 0) {
          await this.client.del(...keys);
        }
      } catch {
        // Ignored
      }
    }

    for (const key of this.memoryFallback.keys()) {
      if (key.startsWith(prefix)) {
        this.memoryFallback.delete(key);
      }
    }
  }

  async checkRateLimit(
    key: string,
    limit: number,
    windowSeconds: number,
  ): Promise<{ allowed: boolean; current: number; ttl: number }> {
    const rateKey = `ratelimit:${key}`;

    if (this.isConnected && this.client) {
      try {
        const current = await this.client.incr(rateKey);
        if (current === 1) {
          await this.client.expire(rateKey, windowSeconds);
        }
        const ttl = await this.client.ttl(rateKey);
        return {
          allowed: current <= limit,
          current,
          ttl: Math.max(ttl, 0),
        };
      } catch {
        // Fall back to memory
      }
    }

    const now = Date.now();
    const item = this.memoryFallback.get(rateKey);

    if (!item || now > item.expiry) {
      this.memoryFallback.set(rateKey, {
        value: 1,
        expiry: now + windowSeconds * 1000,
      });
      return { allowed: true, current: 1, ttl: windowSeconds };
    }

    item.value += 1;
    const ttl = Math.ceil((item.expiry - now) / 1000);
    return {
      allowed: item.value <= limit,
      current: item.value,
      ttl: Math.max(ttl, 0),
    };
  }

  getMetrics(): CacheMetrics {
    const totalRequests = this.metrics.hits + this.metrics.misses;
    const hitRatio = totalRequests > 0 ? Number((this.metrics.hits / totalRequests).toFixed(3)) : 0;

    return {
      ...this.metrics,
      connected: this.isConnected,
      hitRatio,
    };
  }

  async disconnect(): Promise<void> {
    if (this.client) {
      try {
        await this.client.quit();
      } catch {
        // Ignored
      }
      this.isConnected = false;
    }
  }
}

export const cacheService = new RedisCacheService();
