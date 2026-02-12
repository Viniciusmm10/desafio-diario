"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleCors = void 0;
const handleCors = (req, res, next) => {
    res.set('Access-Control-Allow-Origin', '*'); // Em produção, restrinja isso
    res.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    if (req.method === 'OPTIONS') {
        res.status(204).send('');
        return;
    }
    next();
};
exports.handleCors = handleCors;
