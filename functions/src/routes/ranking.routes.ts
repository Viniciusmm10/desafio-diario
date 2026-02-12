
import * as express from 'express';
import * as rankingController from '../controllers/ranking.controller';

const router = express.Router();

// GET /ranking
// Params: ?type=global|local|friends&period=daily|all_time&user_id=...&country_code=BR&friends=id1,id2
router.get('/', rankingController.getRanking);

export default router;
