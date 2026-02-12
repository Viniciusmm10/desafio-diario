
import * as express from 'express';

const WINDOW_MS = 15 * 60 * 1000; // 15 minutos
const MAX_REQUESTS = 100; // Máximo de requisições por IP

const ipHits = new Map<string, { count: number; resetTime: number }>();

export const rateLimiter = (req: any, res: any, next: any) => {
  const ip = req.ip || 'unknown';
  const now = Date.now();

  const record = ipHits.get(ip);

  if (!record || now > record.resetTime) {
    ipHits.set(ip, { count: 1, resetTime: now + WINDOW_MS });
    return next();
  }

  if (record.count >= MAX_REQUESTS) {
    res.status(429).json({
      error: 'Too Many Requests',
      message: 'Tente novamente em alguns minutos.'
    });
    return;
  }

  record.count++;
  next();
};
