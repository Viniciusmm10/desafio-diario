
import * as express from 'express';

const WINDOW_MS = 15 * 60 * 1000;
const MAX_REQUESTS = 100;
const SUBMIT_WINDOW_MS = 60 * 1000;
const SUBMIT_MAX_REQUESTS = 5;
const REGISTER_WINDOW_MS = 60 * 1000;
const REGISTER_MAX_REQUESTS = 3;

const ipHits = new Map<string, { count: number; resetTime: number }>();
const submitIpHits = new Map<string, { count: number; resetTime: number }>();
const submitUserHits = new Map<string, { count: number; resetTime: number }>();
const registerIpHits = new Map<string, { count: number; resetTime: number }>();

const updateHits = (
  map: Map<string, { count: number; resetTime: number }>,
  key: string,
  now: number,
  windowMs: number,
  limit: number
) => {
  const record = map.get(key);
  if (!record || now > record.resetTime) {
    map.set(key, { count: 1, resetTime: now + windowMs });
    return true;
  }
  if (record.count >= limit) {
    return false;
  }
  record.count++;
  return true;
};

export const rateLimiter = (req: any, res: any, next: any) => {
  const ip = req.ip || 'unknown';
  const now = Date.now();
  const allowed = updateHits(ipHits, ip, now, WINDOW_MS, MAX_REQUESTS);

  if (!allowed) {
    res.status(429).json({
      error: 'Too Many Requests',
      message: 'Tente novamente em alguns minutos.'
    });
    return;
  }

  next();
};

export const rateLimiterSubmit = (req: any, res: any, next: any) => {
  const ip = req.ip || 'unknown';
  const now = Date.now();
  const ipAllowed = updateHits(submitIpHits, ip, now, SUBMIT_WINDOW_MS, SUBMIT_MAX_REQUESTS);

  if (!ipAllowed) {
    res.status(429).json({
      error: 'Too Many Requests',
      message: 'Tente novamente em alguns minutos.'
    });
    return;
  }

  const userId = req.user?.uid;
  if (userId) {
    const userAllowed = updateHits(submitUserHits, userId, now, SUBMIT_WINDOW_MS, SUBMIT_MAX_REQUESTS);
    if (!userAllowed) {
      res.status(429).json({
        error: 'Too Many Requests',
        message: 'Tente novamente em alguns minutos.'
      });
      return;
    }
  }

  next();
};

export const rateLimiterRegister = (req: any, res: any, next: any) => {
  const ip = req.ip || 'unknown';
  const now = Date.now();
  const allowed = updateHits(registerIpHits, ip, now, REGISTER_WINDOW_MS, REGISTER_MAX_REQUESTS);

  if (!allowed) {
    res.status(429).json({
      error: 'Too Many Requests',
      message: 'Tente novamente em alguns minutos.'
    });
    return;
  }

  next();
};
