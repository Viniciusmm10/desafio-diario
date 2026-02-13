
import * as express from 'express';
import * as rankingController from '../controllers/ranking.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = express.Router();

const requireAuthForFriends = (req: any, res: any, next: any) => {
  if (req.query.type === 'friends') {
    return authenticate(req, res, next);
  }
  return next();
};

// GET /ranking
// Params: ?type=global|local|friends&period=daily|all_time&user_id=...&country_code=BR&friends=id1,id2
router.get('/', requireAuthForFriends, rankingController.getRanking);

export default router;
