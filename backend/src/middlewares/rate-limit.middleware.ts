import { Request, Response, NextFunction } from 'express';

interface RateBucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, RateBucket>();
const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 180;

/**
 * Lightweight sliding-window in-memory rate limiter for low-latency API protection.
 */
export function apiRateLimiter(req: Request, res: Response, next: NextFunction): void {
  const now = Date.now();
  const key = req.ip || req.socket.remoteAddress || 'unknown';
  const existing = buckets.get(key);

  if (!existing || now >= existing.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + WINDOW_MS });
    res.setHeader('X-RateLimit-Limit', String(MAX_REQUESTS_PER_WINDOW));
    res.setHeader('X-RateLimit-Remaining', String(MAX_REQUESTS_PER_WINDOW - 1));
    next();
    return;
  }

  existing.count += 1;
  const remaining = Math.max(0, MAX_REQUESTS_PER_WINDOW - existing.count);
  res.setHeader('X-RateLimit-Limit', String(MAX_REQUESTS_PER_WINDOW));
  res.setHeader('X-RateLimit-Remaining', String(remaining));
  res.setHeader('X-RateLimit-Reset', String(Math.ceil(existing.resetAt / 1000)));

  if (existing.count > MAX_REQUESTS_PER_WINDOW) {
    res.status(429).json({
      success: false,
      message: 'Too many requests. Please slow down and try again shortly.',
    });
    return;
  }

  // Periodic cleanup to keep memory bounded
  if (buckets.size > 5000) {
    for (const [bucketKey, bucket] of buckets.entries()) {
      if (now >= bucket.resetAt) buckets.delete(bucketKey);
    }
  }

  next();
}
