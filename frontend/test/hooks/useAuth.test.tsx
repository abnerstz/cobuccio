import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useLogin, useRegister, useLogout } from '@/hooks/useAuth';
import { authService } from '@/services/auth.service';

const mockLogin = vi.fn();
const mockLogout = vi.fn();
const mockPush = vi.fn();

vi.mock('@/services/auth.service');
vi.mock('@/store/auth-store', () => ({
  useAuthStore: (selector: any) => {
    const state = {
      user: null,
      isAuthenticated: false,
      login: mockLogin,
      logout: mockLogout,
    };
    return selector(state);
  },
}));
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
    replace: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
  }),
}));

describe('useAuth hooks', () => {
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

  describe('useLogin', () => {
    it('deve fazer login e atualizar estado', async () => {

      const mockUser = {
        id: 'user-id',
        email: 'test@example.com',
        name: 'Test User',
        balance: 100,
      };

      (authService.login as any).mockResolvedValue({
        user: mockUser,
      });

      const { result } = renderHook(() => useLogin(), { wrapper });

      result.current.mutate({
        email: 'test@example.com',
        password: 'password123',
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(authService.login).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123',
      });
      expect(mockLogin).toHaveBeenCalledWith(mockUser);
      expect(mockPush).toHaveBeenCalledWith('/dashboard');
    });
  });

  describe('useRegister', () => {
    it('deve registrar e atualizar estado', async () => {

      const mockUser = {
        id: 'user-id',
        email: 'test@example.com',
        name: 'Test User',
        balance: 0,
      };

      (authService.register as any).mockResolvedValue({
        user: mockUser,
      });

      const { result } = renderHook(() => useRegister(), { wrapper });

      result.current.mutate({
        email: 'test@example.com',
        name: 'Test User',
        cpf: '12345678900',
        password: 'password123',
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(authService.register).toHaveBeenCalled();
      expect(mockLogin).toHaveBeenCalledWith(mockUser);
      expect(mockPush).toHaveBeenCalledWith('/dashboard');
    });
  });

  describe('useLogout', () => {
    it('deve fazer logout e limpar estado', async () => {

      (authService.logout as any).mockResolvedValue(undefined);

      const { result } = renderHook(() => useLogout(), { wrapper });

      result.current.mutate();

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(authService.logout).toHaveBeenCalled();
      expect(mockLogout).toHaveBeenCalled();
      expect(mockPush).toHaveBeenCalledWith('/login');
    });
  });
});

