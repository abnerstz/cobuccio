import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useAuthStore } from '@/store/auth-store';
import * as authLib from '@/lib/auth';

vi.mock('@/lib/auth');

describe('auth-store', () => {
  beforeEach(() => {
    useAuthStore.setState({
      user: null,
      isAuthenticated: false,
    });
  });

  describe('setUser', () => {
    it('deve definir usuário e atualizar estado de autenticação', () => {
      const user = {
        id: 'user-id',
        email: 'test@example.com',
        name: 'Test User',
        balance: 100,
      };

      useAuthStore.getState().setUser(user);

      expect(useAuthStore.getState().user).toEqual(user);
      expect(useAuthStore.getState().isAuthenticated).toBe(true);
    });

    it('deve limpar estado quando usuário é null', () => {
      const user = {
        id: 'user-id',
        email: 'test@example.com',
        name: 'Test User',
        balance: 100,
      };

      useAuthStore.getState().setUser(user);
      useAuthStore.getState().setUser(null);

      expect(useAuthStore.getState().user).toBeNull();
      expect(useAuthStore.getState().isAuthenticated).toBe(false);
    });
  });

  describe('login', () => {
    it('deve fazer login e atualizar estado', () => {
      const user = {
        id: 'user-id',
        email: 'test@example.com',
        name: 'Test User',
        balance: 100,
      };

      useAuthStore.getState().login(user);

      expect(useAuthStore.getState().user).toEqual(user);
      expect(useAuthStore.getState().isAuthenticated).toBe(true);
    });
  });

  describe('logout', () => {
    it('deve fazer logout e limpar estado', () => {
      const user = {
        id: 'user-id',
        email: 'test@example.com',
        name: 'Test User',
        balance: 100,
      };

      useAuthStore.getState().login(user);
      useAuthStore.getState().logout();

      expect(useAuthStore.getState().user).toBeNull();
      expect(useAuthStore.getState().isAuthenticated).toBe(false);
    });
  });

  describe('initialize', () => {
    it('deve inicializar estado baseado em autenticação existente', () => {
      (authLib.isAuthenticated as any).mockReturnValue(true);

      useAuthStore.getState().initialize();

      expect(useAuthStore.getState().isAuthenticated).toBe(true);
    });

    it('deve manter estado não autenticado quando não há autenticação', () => {
      (authLib.isAuthenticated as any).mockReturnValue(false);

      useAuthStore.getState().initialize();

      expect(useAuthStore.getState().isAuthenticated).toBe(false);
    });
  });
});

