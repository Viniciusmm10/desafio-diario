"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.rateLimiterRegister = exports.rateLimiterSubmit = exports.rateLimiter = void 0;
const WINDOW_MS = 15 * 60 * 1000;
const MAX_REQUESTS = 100;
const SUBMIT_WINDOW_MS = 60 * 1000;
const SUBMIT_MAX_REQUESTS = 5;
const REGISTER_WINDOW_MS = 60 * 1000;
const REGISTER_MAX_REQUESTS = 3;
const ipHits = new Map();
const submitIpHits = new Map();
const submitUserHits = new Map();
const registerIpHits = new Map();
const updateHits = (map, key, now, windowMs, limit) => {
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
const rateLimiter = (req, res, next) => {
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
exports.rateLimiter = rateLimiter;
const rateLimiterSubmit = (req, res, next) => {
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
exports.rateLimiterSubmit = rateLimiterSubmit;
const rateLimiterRegister = (req, res, next) => {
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
exports.rateLimiterRegister = rateLimiterRegister;
