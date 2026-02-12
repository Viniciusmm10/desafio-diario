
import { api } from './apiClient';
import { Medal } from '../types';

export interface SubmitResultPayload {
  user_id: string;
  challenge_id: string;
  score: number;
  medal: Medal;
  difficulty: 'EASY' | 'NORMAL' | 'HARD' | 'EXPERT';
}

export interface SubmitResultResponse {
  result_id: string;
  calculated_xp: number;
  streak_bonus: number;
  difficulty_bonus: number;
}

export const resultsService = {
  submit: async (payload: SubmitResultPayload): Promise<SubmitResultResponse> => {
    return api.post<SubmitResultResponse>('/results/submit', payload);
  }
};
