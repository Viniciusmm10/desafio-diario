
import * as express from 'express';
import * as resultController from '../controllers/results.controller';
import { validateBody } from '../middlewares/validateBody';

const router = express.Router();

// POST /results/submit
router.post(
  '/submit', 
  validateBody(['user_id', 'challenge_id', 'score', 'medal', 'difficulty']), 
  resultController.submit
);

export default router;
