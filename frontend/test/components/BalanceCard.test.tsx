import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BalanceCard } from '@/components/dashboard/BalanceCard';

vi.mock('next/link', () => ({
  default: ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}));

describe('BalanceCard', () => {
  it('deve renderizar o saldo corretamente', () => {
    const balance = 150.5;

    render(<BalanceCard balance={balance} />);

    expect(screen.getByText('Saldo Disponível')).toBeInTheDocument();
    expect(screen.getByText(/R\$\s*150,50/)).toBeInTheDocument();
  });

  it('deve renderizar os botões de ação', () => {
    const balance = 100;

    render(<BalanceCard balance={balance} />);

    expect(screen.getByText('Depositar')).toBeInTheDocument();
    expect(screen.getByText('Transferir')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Depositar' })).toHaveAttribute(
      'href',
      '/deposit',
    );
    expect(screen.getByRole('link', { name: 'Transferir' })).toHaveAttribute(
      'href',
      '/transfer',
    );
  });

  it('deve formatar valores negativos corretamente', () => {
    const balance = -50.25;

    render(<BalanceCard balance={balance} />);

    expect(screen.getByText(/-\s*R\$\s*50,25/)).toBeInTheDocument();
  });
});

