
import { db } from './firestore';
import * as admin from 'firebase-admin';
import { getTodayDateString } from '../utils/date.utils';

// Helper: Formata o retorno para o frontend
const formatRankingData = (docs: admin.firestore.QueryDocumentSnapshot[], currentUserId?: string) => {
  const ranking = docs.map((doc, index) => {
    const data = doc.data();
    return {
      rank: index + 1,
      user_id: data.user_id,
      name: data.display_name || data.user_name,
      xp: data.calculated_xp || data.total_xp || 0, // Fallback dependendo da collection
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
export const getDailyRanking = async (limit: number = 50, country?: string) => {
  const today = getTodayDateString();
  let query = db.collection('results')
    .where('date', '==', today)
    .orderBy('calculated_xp', 'desc');

  if (country) {
    query = query.where('country', '==', country);
  }

  const snapshot = await query.limit(limit).get();
  return formatRankingData(snapshot.docs);
};

// 2. Ranking Geral/Semanal/Mensal (Baseado na collection 'users' - Total XP)
// *Para simplificar o MVP, periodos longos usam o Total XP acumulado do usuário*
export const getGeneralRanking = async (limit: number = 50, country?: string) => {
  let query = db.collection('users')
    .orderBy('total_xp', 'desc');

  if (country) {
    query = query.where('country', '==', country);
  }

  const snapshot = await query.limit(limit).get();
  return formatRankingData(snapshot.docs);
};

// 3. Ranking de Amigos (Query por IDs específicos)
export const getFriendsRanking = async (friendIds: string[]) => {
  if (!friendIds || friendIds.length === 0) {
    return { leaderboard: [], userPosition: null };
  }

  // Firestore "in" query limitation: max 10 items per chunk. 
  // Para MVP, limitamos a 10 amigos ou fazemos multiple queries.
  // Assumindo lista pequena (< 10) para este exemplo.
  
  const safeList = friendIds.slice(0, 10); 
  
  const query = db.collection('users')
    .where('user_id', 'in', safeList)
    .orderBy('total_xp', 'desc'); // Compara XP total

  const snapshot = await query.get();
  return formatRankingData(snapshot.docs);
};
