
import * as express from 'express';

export const handleCors = (req: any, res: any, next: any) => {
  res.set('Access-Control-Allow-Origin', '*'); // Em produção, restrinja isso
  res.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.status(204).send('');
    return;
  }

  next();
};
