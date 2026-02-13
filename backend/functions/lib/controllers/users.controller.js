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
exports.getProfile = exports.register = void 0;
const userService = __importStar(require("../services/users.service"));
const register = async (req, res) => {
    try {
        const { user_id: bodyUserId, display_name, country } = req.body;
        const user_id = req.user?.uid;
        if (!user_id) {
            res.status(401).json({ error: 'Unauthorized' });
            return;
        }
        if (bodyUserId && bodyUserId !== user_id) {
            res.status(400).json({ error: 'user_id mismatch' });
            return;
        }
        if (!user_id || user_id.length < 10) {
            res.status(400).json({ error: 'Invalid user_id' });
            return;
        }
        const user = await userService.getOrCreateUser({ user_id, display_name, country });
        res.json(user);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to register user' });
    }
};
exports.register = register;
const getProfile = async (req, res) => {
    try {
        const { user_id } = req.params;
        const user = await userService.getUserById(user_id);
        if (!user) {
            res.status(404).json({ error: 'User not found' });
            return;
        }
        res.json(user);
    }
    catch (error) {
        res.status(500).json({ error: 'Internal Error' });
    }
};
exports.getProfile = getProfile;
