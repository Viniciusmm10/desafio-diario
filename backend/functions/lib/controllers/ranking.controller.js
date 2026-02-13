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
exports.getRanking = void 0;
const rankingService = __importStar(require("../services/ranking.service"));
const getRanking = async (req, res) => {
    try {
        const { type, period } = req.query; // type: 'global' | 'local' | 'friends'
        const { country_code } = req.query; // Para personalização
        let data;
        // Lógica simples de roteamento de serviço
        if (type === 'friends') {
            // Para amigos, esperamos uma lista de IDs no body (POST seria melhor, mas query param complexo em GET é ruim)
            // Workaround: Passar lista comma-separated string
            const friendsString = req.query.friends;
            const friendIds = friendsString ? friendsString.split(',') : [];
            const currentUserId = req.user?.uid;
            if (currentUserId)
                friendIds.push(currentUserId);
            data = await rankingService.getFriendsRanking(friendIds);
        }
        else if (period === 'daily') {
            // Ranking Diário (usa tabela de resultados)
            const countryFilter = type === 'local' ? (country_code || 'BR') : undefined;
            data = await rankingService.getDailyRanking(50, countryFilter);
        }
        else {
            // Ranking Geral (usa tabela de usuários - XP total)
            const countryFilter = type === 'local' ? (country_code || 'BR') : undefined;
            data = await rankingService.getGeneralRanking(50, countryFilter);
        }
        res.json(data);
    }
    catch (error) {
        console.error('Ranking Error:', error);
        res.status(500).json({ error: 'Failed to fetch ranking' });
    }
};
exports.getRanking = getRanking;
