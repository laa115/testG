import { create } from 'zustand';

interface User {
  id: string;
  username: string;
  role: 'ADMIN' | 'SURVIVOR' | 'NIKITA';
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  setUser: (user: User | null) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  setUser: (user) => set({ user, isAuthenticated: !!user }),
}));
