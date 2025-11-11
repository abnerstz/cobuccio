'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth-store';
import { useCurrentUser } from '@/hooks/useUsers';
import { Header } from '@/components/layout/Header';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const initialize = useAuthStore((state) => state.initialize);
  const [mounted, setMounted] = useState(false);
  const { data: currentUser, isLoading: isLoadingUser, isError: isErrorUser } = useCurrentUser();

  useEffect(() => {
    setMounted(true);
    if (typeof window !== 'undefined') {
      setTimeout(() => {
        initialize();
      }, 100);
    }
  }, [initialize]);

  useEffect(() => {
    if (!mounted || (!isAuthenticated && !user)) return;

    const refreshToken = async () => {
      try {
        await fetch(
          `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/auth/refresh`,
          {
            method: 'POST',
            credentials: 'include',
          },
        );
      } catch (error) {
        console.error('Erro ao renovar token:', error);
      }
    };

    refreshToken();

    const refreshInterval = setInterval(refreshToken, 30 * 60 * 1000);

    return () => clearInterval(refreshInterval);
  }, [mounted, isAuthenticated, user]);

  useEffect(() => {
    if (currentUser && mounted) {
      setUser(currentUser);
    }
  }, [currentUser, setUser, mounted]);

  useEffect(() => {
    if (!mounted) return;

    if (isAuthenticated || user) {
      return;
    }

    if (isLoadingUser) {
      return;
    }

    if (isErrorUser) {
      router.push('/login');
      return;
    }

    if (!currentUser && !isLoadingUser) {
      router.push('/login');
    }
  }, [mounted, isAuthenticated, user, currentUser, isLoadingUser, isErrorUser, router]);

  if (!mounted) {
    return null;
  }

  if ((isLoadingUser || !currentUser) && (isAuthenticated || user)) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Carregando...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated && !user && !isLoadingUser && !currentUser) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">{children}</main>
    </div>
  );
}


