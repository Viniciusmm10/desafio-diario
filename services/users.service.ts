
import { api } from './apiClient';

export interface UserDTO {
  user_id: string;
  display_name: string;
  country: string;
  total_xp: number;
  current_streak: number;
}

export const usersService = {
  register: async (userId: string, displayName?: string, country?: string): Promise<UserDTO> => {
    return api.post<UserDTO>('/users/register', {
      user_id: userId,
      display_name: displayName,
      country: country || 'BR'
    });
  },

  getProfile: async (userId: string): Promise<UserDTO> => {
    return api.get<UserDTO>(`/users/${userId}`);
  }
};
