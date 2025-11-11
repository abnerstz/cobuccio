'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTransactions, useReverseTransaction } from '@/hooks/useTransactions';
import { reverseSchema, ReverseFormData } from '@/lib/validations';
import { Transaction } from '@/types';

export default function TransactionsPage() {
  const [page, setPage] = useState(1);
  const limit = 10;
  const [selectedTransactionId, setSelectedTransactionId] = useState<string | null>(null);

  const { data, isLoading } = useTransactions(page, limit);
  const { mutate: reverseTransaction, isPending: isReversing } = useReverseTransaction();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ReverseFormData>({
    resolver: zodResolver(reverseSchema),
  });

  const handleReverse = (transactionId: string) => {
    setSelectedTransactionId(transactionId);
  };

  const onSubmitReverse = (data: ReverseFormData) => {
    if (!selectedTransactionId) return;

    reverseTransaction(
      { transactionId: selectedTransactionId, data },
      {
        onSuccess: () => {
          reset();
          setSelectedTransactionId(null);
        },
      },
    );
  };

  if (isLoading) {
    return <div className="text-center py-8">Carregando...</div>;
  }

  const transactions: Transaction[] = data?.transactions || [];
  const total = data?.total || 0;
  const totalPages = Math.ceil(total / limit);

  return (
    <div className="px-4 py-6 sm:px-0">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">
        Histórico de Transações
      </h1>

      {selectedTransactionId && (
        <div className="mb-4 bg-white shadow rounded-lg p-4">
          <h3 className="text-lg font-semibold mb-2">Reverter Transação</h3>
          <form onSubmit={handleSubmit(onSubmitReverse)} className="space-y-2">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Motivo da Reversão
              </label>
              <textarea
                {...register('reason')}
                rows={3}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              />
              {errors.reason && (
                <p className="mt-1 text-sm text-red-600">{errors.reason.message}</p>
              )}
            </div>
            <div className="flex space-x-2">
              <button
                type="submit"
                disabled={isReversing}
                className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 disabled:opacity-50"
              >
                {isReversing ? 'Revertendo...' : 'Confirmar Reversão'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedTransactionId(null);
                  reset();
                }}
                className="bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400"
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white shadow rounded-lg overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Data
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Tipo
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Valor
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Ações
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {transactions.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-4 text-center text-gray-500">
                  Nenhuma transação encontrada
                </td>
              </tr>
            ) : (
              transactions.map((transaction) => (
                <tr key={transaction.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {new Date(transaction.createdAt).toLocaleString('pt-BR')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span
                      className={`px-2 py-1 rounded-full text-xs ${
                        transaction.type === 'DEPOSIT'
                          ? 'bg-green-100 text-green-800'
                          : transaction.type === 'TRANSFER_IN'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {transaction.type === 'DEPOSIT'
                        ? 'Depósito'
                        : transaction.type === 'TRANSFER_IN'
                          ? 'Recebido'
                          : 'Enviado'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <span
                      className={
                        transaction.type === 'TRANSFER_OUT'
                          ? 'text-red-600'
                          : 'text-green-600'
                      }
                    >
                      {transaction.type === 'TRANSFER_OUT' ? '-' : '+'}
                      {new Intl.NumberFormat('pt-BR', {
                        style: 'currency',
                        currency: 'BRL',
                      }).format(transaction.amount)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    {transaction.status === 'REVERSED' ? (
                      <span className="text-gray-500">Revertida</span>
                    ) : (
                      <span className="text-green-600">Concluída</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    {transaction.status === 'COMPLETED' &&
                      transaction.type !== 'TRANSFER_IN' && (
                        <button
                          onClick={() => handleReverse(transaction.id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          Reverter
                        </button>
                      )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {totalPages > 1 && (
          <div className="bg-gray-50 px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
            <div className="flex-1 flex justify-between sm:hidden">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
              >
                Anterior
              </button>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
              >
                Próxima
              </button>
            </div>
            <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-gray-700">
                  Página <span className="font-medium">{page}</span> de{' '}
                  <span className="font-medium">{totalPages}</span>
                </p>
              </div>
              <div>
                <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                  >
                    Anterior
                  </button>
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                  >
                    Próxima
                  </button>
                </nav>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
