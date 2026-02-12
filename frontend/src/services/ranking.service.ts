
import { api } from './api';

export interface RankingItemBackend {
  rank: number;
  user_id: string;
  name: string;
  xp: number;
  country: string;
}

export interface RankingResponse {
  leaderboard: RankingItemBackend[];
  userPosition: RankingItemBackend | null;
}

export const rankingService = {
  getGlobal: async (period: 'daily' | 'all_time' = 'daily'): Promise<RankingResponse> => {
    return api.get<RankingResponse>(`/ranking?type=global&period=${period}`);
  },

  getLocal: async (period: 'daily' | 'all_time' = 'daily', countryCode: string = 'BR'): Promise<RankingResponse> => {
    return api.get<RankingResponse>(`/ranking?type=local&period=${period}&country_code=${countryCode}`);
  },

  getFriends: async (friendIds: string[]): Promise<RankingResponse> => {
    const friendsParam = friendIds.join(',');
    return api.get<RankingResponse>(`/ranking?type=friends&friends=${friendsParam}`);
  },

  getGlobalRanking: async (): Promise<RankingResponse> => {
    return api.get<RankingResponse>(`/ranking?type=global&period=daily`);
  },

  getLocalRanking: async (countryCode: string): Promise<RankingResponse> => {
    return api.get<RankingResponse>(`/ranking?type=local&period=daily&country_code=${countryCode}`);
  },

  getFriendsRanking: async (userId: string): Promise<RankingResponse> => {
    void userId;
    return api.get<RankingResponse>(`/ranking?type=friends&friends=`);
  }
};
