
import * as express from 'express';
import * as userController from '../controllers/users.controller';
import { validateBody } from '../middlewares/validateBody';

const router = express.Router();

// POST /users/register
router.post('/register', validateBody(['user_id']), userController.register);

// GET /users/:user_id
router.get('/:user_id', userController.getProfile);

export default router;
