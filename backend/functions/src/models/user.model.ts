
import * as admin from 'firebase-admin';

export interface User {
  user_id: string;        // UUID v4
  display_name: string;   // Nome exibido no ranking
  country: string;        // Código ISO (ex: BR, US)
  total_xp: number;       // XP acumulado (para rankings mensais/gerais)
  current_streak: number; // Dias consecutivos jogando
  last_played_at: string | null; // ISO Date YYYY-MM-DD
  created_at: admin.firestore.Timestamp;
  last_login: admin.firestore.Timestamp;
}

export interface CreateUserDTO {
  user_id: string;
  display_name?: string;
  country?: string;
}
