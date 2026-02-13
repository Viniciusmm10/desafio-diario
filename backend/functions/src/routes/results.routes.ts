
import * as express from 'express';
import * as resultController from '../controllers/results.controller';
import { validateBody } from '../middlewares/validateBody';
import { authenticate } from '../middlewares/auth.middleware';
import { rateLimiterSubmit } from '../middlewares/rateLimit';

const router = express.Router();

// POST /results/submit
router.post(
  '/submit', 
  authenticate,
  rateLimiterSubmit,
  validateBody(['user_id', 'challenge_id', 'score', 'medal', 'difficulty']), 
  resultController.submit
);

export default router;
