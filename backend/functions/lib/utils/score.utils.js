"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.calculateTotalXP = exports.ScoreRules = void 0;
const result_model_1 = require("../models/result.model");
exports.ScoreRules = {
    MEDAL_POINTS: {
        [result_model_1.Medal.GOLD]: 100,
        [result_model_1.Medal.SILVER]: 70,
        [result_model_1.Medal.BRONZE]: 40,
        [result_model_1.Medal.NONE]: 10
    },
    DIFFICULTY_BONUS: {
        'EASY': 0,
        'NORMAL': 0,
        'HARD': 5,
        'EXPERT': 10
    },
    MAX_STREAK_BONUS: 20
};
/**
 * Calcula o XP final baseado na medalha, dificuldade e streak atual.
 */
const calculateTotalXP = (medal, difficulty, currentStreak) => {
    const basePoints = exports.ScoreRules.MEDAL_POINTS[medal] || 10;
    // Bônus de Dificuldade
    const diffKey = difficulty;
    const difficultyBonus = exports.ScoreRules.DIFFICULTY_BONUS[diffKey] || 0;
    // Bônus de Streak (Limitado a 20)
    const streakBonus = Math.min(currentStreak, exports.ScoreRules.MAX_STREAK_BONUS);
    return {
        total: basePoints + difficultyBonus + streakBonus,
        streakBonus,
        difficultyBonus
    };
};
exports.calculateTotalXP = calculateTotalXP;
