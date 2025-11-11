import api from '@/lib/api';
import { Transaction, DepositDto, TransferDto, ReverseDto } from '@/types';

export const transactionsService = {
  deposit: async (data: DepositDto): Promise<{
    message: string;
    transaction: Transaction;
    newBalance: number;
  }> => {
    const response = await api.post('/transactions/deposit', data);
    return response.data;
  },

  transfer: async (data: TransferDto): Promise<{
    message: string;
    transactions: Transaction[];
  }> => {
    const response = await api.post('/transactions/transfer', data);
    return response.data;
  },

  reverse: async (transactionId: string, data: ReverseDto): Promise<void> => {
    await api.post(`/transactions/${transactionId}/reverse`, data);
  },

  findAll: async (page: number = 1, limit: number = 10): Promise<{
    transactions: Transaction[];
    total: number;
  }> => {
    const response = await api.get('/transactions', {
      params: { page, limit },
    });
    return response.data;
  },

  findOne: async (id: string): Promise<Transaction> => {
    const response = await api.get(`/transactions/${id}`);
    return response.data;
  },
};


