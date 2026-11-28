import { Request, Response, NextFunction } from 'express';
import { cacheService } from '../config/redis.js';
import { sendError } from '../utils/apiResponse.js';

export const createDistributedRateLimiter = (limit: number, windowSeconds: number, prefix: string = 'api') => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const ip = req.ip || req.socket.remoteAddress || '127.0.0.1';
    const key = `${prefix}:${ip}`;

    try {
      const result = await cacheService.checkRateLimit(key, limit, windowSeconds);

      res.setHeader('X-RateLimit-Limit', limit);
      res.setHeader('X-RateLimit-Remaining', Math.max(0, limit - result.current));
      res.setHeader('X-RateLimit-Reset', result.ttl);

      if (!result.allowed) {
        res.setHeader('Retry-After', result.ttl);
        return sendError(
          res,
          'Too many requests. Please slow down and try again later.',
          429,
          { retryAfterSeconds: result.ttl },
          'RATE_LIMIT_EXCEEDED',
        );
      }

      next();
    } catch {
      // In case of an unexpected rate limiter error, fail open to avoid service disruption
      next();
    }
  };
};
