"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.submitDailyResult = void 0;
const firestore_1 = require("./firestore");
const date_utils_1 = require("../utils/date.utils");
const score_utils_1 = require("../utils/score.utils");
const submitDailyResult = async (data) => {
    const today = (0, date_utils_1.getTodayDateString)();
    const resultId = `${today}_${data.user_id}`; // ID Único por dia e usuário
    const resultRef = firestore_1.db.collection('results').doc(resultId);
    const userRef = firestore_1.db.collection('users').doc(data.user_id);
    // 1. Transação para garantir consistência (Streak + Score + Anti-Duplicate)
    return await firestore_1.db.runTransaction(async (transaction) => {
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
        const userData = userDoc.data();
        // 2. Calculate Streak
        let newStreak = 1;
        if (userData.last_played_at) {
            if ((0, date_utils_1.isConsecutiveDay)(userData.last_played_at, today)) {
                newStreak = userData.current_streak + 1;
            }
            else if (userData.last_played_at === today) {
                newStreak = userData.current_streak; // Should correspond to ALREADY_SUBMITTED check, but safe guard
            }
            else {
                newStreak = 1; // Streak broken
            }
        }
        // 3. Calculate XP
        const { total, streakBonus, difficultyBonus } = (0, score_utils_1.calculateTotalXP)(data.medal, data.difficulty, newStreak);
        // 4. Create Result Object
        const newResult = {
            result_id: resultId,
            user_id: data.user_id,
            challenge_id: data.challenge_id,
            date: today,
            score: data.score,
            calculated_xp: total,
            medal: data.medal,
            streak_bonus: streakBonus,
            difficulty_bonus: difficultyBonus,
            created_at: firestore_1.admin.firestore.Timestamp.now(),
            country: userData.country,
            user_name: userData.display_name
        };
        // 5. Writes
        transaction.set(resultRef, newResult);
        transaction.update(userRef, {
            current_streak: newStreak,
            last_played_at: today,
            total_xp: firestore_1.admin.firestore.FieldValue.increment(total) // Atomic increment
        });
        return newResult;
    });
};
exports.submitDailyResult = submitDailyResult;
