
import * as admin from 'firebase-admin';

export enum Medal {
  GOLD = 'GOLD',
  SILVER = 'SILVER',
  BRONZE = 'BRONZE',
  NONE = 'NONE'
}

export interface Result {
  result_id: string;      // Formato: YYYY-MM-DD_user_id
  user_id: string;
  challenge_id: string;
  date: string;           // YYYY-MM-DD (Data do desafio)
  score: number;          // Pontuação numérica do jogo
  calculated_xp: number;  // XP final (Score + Bônus)
  medal: Medal;
  streak_bonus: number;
  difficulty_bonus: number;
  created_at: admin.firestore.Timestamp;
  country: string;        // Desnormalizado para facilitar queries locais
  user_name: string;      // Desnormalizado para ranking
}

export interface SubmitResultDTO {
  user_id: string;
  challenge_id: string;
  score: number;
  medal: Medal;
  difficulty: 'EASY' | 'NORMAL' | 'HARD' | 'EXPERT';
}
