"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
const express = __importStar(require("express"));
const rankingController = __importStar(require("../controllers/ranking.controller"));
const auth_middleware_1 = require("../middlewares/auth.middleware");
const router = express.Router();
const requireAuthForFriends = (req, res, next) => {
    if (req.query.type === 'friends') {
        return (0, auth_middleware_1.authenticate)(req, res, next);
    }
    return next();
};
// GET /ranking
// Params: ?type=global|local|friends&period=daily|all_time&user_id=...&country_code=BR&friends=id1,id2
router.get('/', requireAuthForFriends, rankingController.getRanking);
exports.default = router;
