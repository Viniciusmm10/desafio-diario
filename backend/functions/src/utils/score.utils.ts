
import { Medal } from '../models/result.model';

export const ScoreRules = {
  MEDAL_POINTS: {
    [Medal.GOLD]: 100,
    [Medal.SILVER]: 70,
    [Medal.BRONZE]: 40,
    [Medal.NONE]: 10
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
export const calculateTotalXP = (
  medal: Medal, 
  difficulty: string, 
  currentStreak: number
): { total: number, streakBonus: number, difficultyBonus: number } => {
  
  const basePoints = ScoreRules.MEDAL_POINTS[medal] || 10;
  
  // Bônus de Dificuldade
  const diffKey = difficulty as keyof typeof ScoreRules.DIFFICULTY_BONUS;
  const difficultyBonus = ScoreRules.DIFFICULTY_BONUS[diffKey] || 0;

  // Bônus de Streak (Limitado a 20)
  const streakBonus = Math.min(currentStreak, ScoreRules.MAX_STREAK_BONUS);

  return {
    total: basePoints + difficultyBonus + streakBonus,
    streakBonus,
    difficultyBonus
  };
};
