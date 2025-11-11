import api from '@/lib/api';
import { User } from '@/types';

export const usersService = {
  getBalance: async (): Promise<{ balance: number }> => {
    const response = await api.get('/users/balance');
    return response.data;
  },
  getCurrentUser: async (): Promise<User> => {
    const response = await api.get('/users/me');
    return response.data;
  },
  findAll: async (): Promise<{ users: User[] }> => {
    const response = await api.get('/users');
    return response.data;
  },
};


