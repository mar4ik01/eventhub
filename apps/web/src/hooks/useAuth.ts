'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AuthUser } from '@/lib/api';

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  setAuth: (user: AuthUser, accessToken: string) => void;
  updateRole: (role: AuthUser['role']) => void;
  logout: () => void;
}

// Persisted to localStorage so the session survives page reloads.
// (For production you'd also wire refresh-token rotation; access token here
//  is enough to show the logged-in state and call protected routes.)
export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      setAuth: (user, accessToken) => set({ user, accessToken }),
      updateRole: (role) =>
        set((s) => (s.user ? { user: { ...s.user, role } } : s)),
      logout: () => set({ user: null, accessToken: null }),
    }),
    { name: 'eventhub-auth' },
  ),
);
