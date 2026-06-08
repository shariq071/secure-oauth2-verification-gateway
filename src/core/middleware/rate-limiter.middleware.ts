import { Request, Response, NextFunction } from 'express';
import { RateLimitError } from '../errors/rate-limit-error';

export interface RateLimiterOptions {
  windowMs: number;
  maxRequests: number;
}

interface RateLimitRecord {
  count: number;
  resetTime: number;
}

export const rateLimiter = (options: RateLimiterOptions) => {
  const store = new Map<string, RateLimitRecord>();

  setInterval(() => {
    const now = Date.now();
    for (const [ip, record] of store.entries()) {
      if (now > record.resetTime) {
        store.delete(ip);
      }
    }
  }, options.windowMs).unref();

  return (req: Request, res: Response, next: NextFunction): void => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const now = Date.now();

    let record = store.get(ip);

    if (!record || now > record.resetTime) {
      record = { count: 0, resetTime: now + options.windowMs };
    }

    record.count++;
    store.set(ip, record);

    res.setHeader('X-RateLimit-Limit', options.maxRequests);
    res.setHeader('X-RateLimit-Remaining', Math.max(0, options.maxRequests - record.count));

    if (record.count > options.maxRequests) {
      next(new RateLimitError());
      return;
    }

    next();
  };
};
