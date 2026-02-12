"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getFriendsRanking = exports.getGeneralRanking = exports.getDailyRanking = void 0;
const firestore_1 = require("./firestore");
const date_utils_1 = require("../utils/date.utils");
// Helper: Formata o retorno para o frontend
const formatRankingData = (docs, currentUserId) => {
    const ranking = docs.map((doc, index) => {
        const data = doc.data();
        return {
            rank: index + 1,
            user_id: data.user_id,
            name: data.display_name || data.user_name,
            xp: data.calculated_xp || data.total_xp || 0,
            country: data.country
        };
    });
    // Encontra posição do usuário se não estiver no top list retornado
    // Nota: Para um MVP, retornamos apenas o topo. Implementação real exigiria count query.
    const userEntry = currentUserId ? ranking.find(r => r.user_id === currentUserId) : null;
    return {
        leaderboard: ranking,
        userPosition: userEntry || null
    };
};
// 1. Ranking Diário (Baseado na collection 'results' de hoje)
const getDailyRanking = async (limit = 50, country) => {
    const today = (0, date_utils_1.getTodayDateString)();
    let query = firestore_1.db.collection('results')
        .where('date', '==', today)
        .orderBy('calculated_xp', 'desc');
    if (country) {
        query = query.where('country', '==', country);
    }
    const snapshot = await query.limit(limit).get();
    return formatRankingData(snapshot.docs);
};
exports.getDailyRanking = getDailyRanking;
// 2. Ranking Geral/Semanal/Mensal (Baseado na collection 'users' - Total XP)
// *Para simplificar o MVP, periodos longos usam o Total XP acumulado do usuário*
const getGeneralRanking = async (limit = 50, country) => {
    let query = firestore_1.db.collection('users')
        .orderBy('total_xp', 'desc');
    if (country) {
        query = query.where('country', '==', country);
    }
    const snapshot = await query.limit(limit).get();
    return formatRankingData(snapshot.docs);
};
exports.getGeneralRanking = getGeneralRanking;
// 3. Ranking de Amigos (Query por IDs específicos)
const getFriendsRanking = async (friendIds) => {
    if (!friendIds || friendIds.length === 0) {
        return { leaderboard: [], userPosition: null };
    }
    // Firestore "in" query limitation: max 10 items per chunk. 
    // Para MVP, limitamos a 10 amigos ou fazemos multiple queries.
    // Assumindo lista pequena (< 10) para este exemplo.
    const safeList = friendIds.slice(0, 10);
    const query = firestore_1.db.collection('users')
        .where('user_id', 'in', safeList)
        .orderBy('total_xp', 'desc'); // Compara XP total
    const snapshot = await query.get();
    return formatRankingData(snapshot.docs);
};
exports.getFriendsRanking = getFriendsRanking;
