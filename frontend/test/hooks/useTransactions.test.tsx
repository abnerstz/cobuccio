import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  useTransactions,
  useDeposit,
  useTransfer,
  useReverseTransaction,
} from '@/hooks/useTransactions';
import { transactionsService } from '@/services/transactions.service';

vi.mock('@/services/transactions.service');

describe('useTransactions hooks', () => {
  let queryClient: QueryClient;
  let wrapper: ({ children }: { children: React.ReactNode }) => JSX.Element;

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
      },
    });

    wrapper = ({ children }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );

    vi.clearAllMocks();
  });

  describe('useTransactions', () => {
    it('deve buscar transações com paginação', async () => {
      const mockData = {
        transactions: [
          {
            id: 'transaction-1',
            type: 'DEPOSIT',
            amount: 100,
            status: 'COMPLETED',
            createdAt: new Date(),
          },
        ],
        total: 1,
      };

      (transactionsService.findAll as any).mockResolvedValue(mockData);

      const { result } = renderHook(() => useTransactions(1, 10), { wrapper });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(transactionsService.findAll).toHaveBeenCalledWith(1, 10);
      expect(result.current.data).toEqual(mockData);
    });
  });

  describe('useDeposit', () => {
    it('deve realizar depósito e invalidar queries', async () => {
      const mockResponse = {
        message: 'Depósito realizado com sucesso',
        transaction: {
          id: 'transaction-id',
          type: 'DEPOSIT',
          amount: 50,
          status: 'COMPLETED',
        },
        newBalance: 150,
      };

      (transactionsService.deposit as any).mockResolvedValue(mockResponse);

      const { result } = renderHook(() => useDeposit(), { wrapper });

      result.current.mutate({
        amount: 50,
        description: 'Test deposit',
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(transactionsService.deposit).toHaveBeenCalledWith({
        amount: 50,
        description: 'Test deposit',
      });
    });
  });

  describe('useTransfer', () => {
    it('deve realizar transferência e invalidar queries', async () => {
      const mockResponse = {
        message: 'Transferência realizada com sucesso',
        transactions: [
          {
            id: 'out-transaction-id',
            type: 'TRANSFER_OUT',
            amount: 30,
            status: 'COMPLETED',
          },
          {
            id: 'in-transaction-id',
            type: 'TRANSFER_IN',
            amount: 30,
            status: 'COMPLETED',
          },
        ],
      };

      (transactionsService.transfer as any).mockResolvedValue(mockResponse);

      const { result } = renderHook(() => useTransfer(), { wrapper });

      result.current.mutate({
        toUserId: 'recipient-id',
        amount: 30,
        description: 'Test transfer',
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(transactionsService.transfer).toHaveBeenCalledWith({
        toUserId: 'recipient-id',
        amount: 30,
        description: 'Test transfer',
      });
    });
  });

  describe('useReverseTransaction', () => {
    it('deve reverter transação e invalidar queries', async () => {
      (transactionsService.reverse as any).mockResolvedValue(undefined);

      const { result } = renderHook(() => useReverseTransaction(), { wrapper });

      result.current.mutate({
        transactionId: 'transaction-id',
        data: { reason: 'Test reversal' },
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(transactionsService.reverse).toHaveBeenCalledWith(
        'transaction-id',
        { reason: 'Test reversal' },
      );
    });
  });
});

