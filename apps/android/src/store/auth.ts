/** Session state. Only the token is persisted; provider keys never are. */

import { create } from 'zustand';

import { clearToken, getToken, setToken } from '@/services/api';

interface AuthState {
  token: string | null;
  ready: boolean;
  load: () => Promise<void>;
  signIn: (token: string) => Promise<void>;
  signOut: () => Promise<void>;
}

export const useAuth = create<AuthState>((set) => ({
  token: null,
  ready: false,
  load: async () => {
    const token = await getToken();
    set({ token, ready: true });
  },
  signIn: async (token) => {
    await setToken(token);
    set({ token, ready: true });
  },
  signOut: async () => {
    await clearToken();
    set({ token: null });
  },
}));
