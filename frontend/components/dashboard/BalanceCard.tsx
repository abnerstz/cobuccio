'use client';

import Link from 'next/link';

interface BalanceCardProps {
  balance: number;
}

export function BalanceCard({ balance }: BalanceCardProps) {
  return (
    <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg shadow-lg p-8 text-white">
      <h2 className="text-sm font-medium opacity-90">Saldo Disponível</h2>
      <p className="text-4xl font-bold mt-2">
        {new Intl.NumberFormat('pt-BR', {
          style: 'currency',
          currency: 'BRL',
        }).format(balance)}
      </p>
      <div className="mt-6 flex space-x-4">
        <Link
          href="/deposit"
          className="bg-white text-blue-600 px-4 py-2 rounded-md font-medium hover:bg-gray-100"
        >
          Depositar
        </Link>
        <Link
          href="/transfer"
          className="bg-white/20 text-white px-4 py-2 rounded-md font-medium hover:bg-white/30"
        >
          Transferir
        </Link>
      </div>
    </div>
  );
}


