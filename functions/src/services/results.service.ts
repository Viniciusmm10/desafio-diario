
import { db, admin } from './firestore';
import { SubmitResultDTO, Result } from '../models/result.model';
import { getTodayDateString, isConsecutiveDay } from '../utils/date.utils';
import { calculateTotalXP } from '../utils/score.utils';
import { User } from '../models/user.model';

export const submitDailyResult = async (data: SubmitResultDTO) => {
  const today = getTodayDateString();
  const resultId = `${today}_${data.user_id}`; // ID Único por dia e usuário
  
  const resultRef = db.collection('results').doc(resultId);
  const userRef = db.collection('users').doc(data.user_id);

  // 1. Transação para garantir consistência (Streak + Score + Anti-Duplicate)
  return await db.runTransaction(async (transaction) => {
    // Check if result already exists
    const resultDoc = await transaction.get(resultRef);
    if (resultDoc.exists) {
      throw new Error('ALREADY_SUBMITTED_TODAY');
    }

    // Get User Data
    const userDoc = await transaction.get(userRef);
    if (!userDoc.exists) {
      throw new Error('USER_NOT_FOUND');
    }
    const userData = userDoc.data() as User;

    // 2. Calculate Streak
    let newStreak = 1;
    if (userData.last_played_at) {
      if (isConsecutiveDay(userData.last_played_at, today)) {
        newStreak = userData.current_streak + 1;
      } else if (userData.last_played_at === today) {
        newStreak = userData.current_streak; // Should correspond to ALREADY_SUBMITTED check, but safe guard
      } else {
        newStreak = 1; // Streak broken
      }
    }

    // 3. Calculate XP
    const { total, streakBonus, difficultyBonus } = calculateTotalXP(data.medal, data.difficulty, newStreak);

    // 4. Create Result Object
    const newResult: Result = {
      result_id: resultId,
      user_id: data.user_id,
      challenge_id: data.challenge_id,
      date: today,
      score: data.score,
      calculated_xp: total,
      medal: data.medal,
      streak_bonus: streakBonus,
      difficulty_bonus: difficultyBonus,
      created_at: admin.firestore.Timestamp.now(),
      country: userData.country,
      user_name: userData.display_name
    };

    // 5. Writes
    transaction.set(resultRef, newResult);
    transaction.update(userRef, {
      current_streak: newStreak,
      last_played_at: today,
      total_xp: admin.firestore.FieldValue.increment(total) // Atomic increment
    });

    return newResult;
  });
};
