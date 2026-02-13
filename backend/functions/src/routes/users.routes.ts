
import * as express from 'express';
import * as userController from '../controllers/users.controller';
import { validateBody } from '../middlewares/validateBody';
import { authenticate } from '../middlewares/auth.middleware';
import { rateLimiterRegister } from '../middlewares/rateLimit';

const router = express.Router();

// POST /users/register
router.post('/register', authenticate, rateLimiterRegister, validateBody(['user_id']), userController.register);

// GET /users/:user_id
router.get('/:user_id', userController.getProfile);

export default router;
