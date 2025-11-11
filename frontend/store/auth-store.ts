import { create } from 'zustand';
import { User } from '@/types';
import { isAuthenticated } from '@/lib/auth';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  setUser: (user: User | null) => void;
  login: (user: User) => void;
  logout: () => void;
  initialize: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  setUser: (user) => set({ user, isAuthenticated: !!user }),
  login: (user) => {
    set({ user, isAuthenticated: true });
  },
  logout: () => {
    set({ user: null, isAuthenticated: false });
  },
  initialize: () => {
    if (typeof window !== 'undefined') {
      const state = get();
      if (state.user || state.isAuthenticated) {
        const authenticated = isAuthenticated();
        if (authenticated) {
          set({ isAuthenticated: true });
        }
      } else {
        const authenticated = isAuthenticated();
        set({ isAuthenticated: authenticated });
      }
    }
  },
}));


