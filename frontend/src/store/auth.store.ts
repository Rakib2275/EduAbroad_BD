import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AuthUser, Role } from '@/types';

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  refreshToken: string | null;
  hasHydrated: boolean;
  setAuth: (user: AuthUser, accessToken: string, refreshToken: string) => void;
  setTokens: (accessToken: string, refreshToken: string) => void;
  setUser: (user: AuthUser) => void;
  logout: () => void;
  setHasHydrated: (state: boolean) => void;
}

const syncAuthCookies = (role?: Role | null, hasToken = false) => {
  if (typeof document === 'undefined') return;
  if (hasToken && role) {
    document.cookie = `eduabroad_role=${role}; path=/; max-age=${7 * 24 * 60 * 60}; SameSite=Lax`;
    document.cookie = `eduabroad_auth=1; path=/; max-age=${7 * 24 * 60 * 60}; SameSite=Lax`;
  } else {
    document.cookie = 'eduabroad_role=; path=/; max-age=0';
    document.cookie = 'eduabroad_auth=; path=/; max-age=0';
  }
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      hasHydrated: false,

      setAuth: (user, accessToken, refreshToken) => {
        syncAuthCookies(user.role, true);
        set({ user, accessToken, refreshToken });
      },

      setTokens: (accessToken, refreshToken) => {
        set((state) => {
          syncAuthCookies(state.user?.role, true);
          return { accessToken, refreshToken };
        });
      },

      setUser: (user) => {
        syncAuthCookies(user.role, true);
        set({ user });
      },

      logout: () => {
        syncAuthCookies(null, false);
        set({ user: null, accessToken: null, refreshToken: null });
      },

      setHasHydrated: (state) => set({ hasHydrated: state }),
    }),
    {
      name: 'eduabroad-auth-storage',
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);

export function getDashboardPathByRole(role?: Role | null): string {
  switch (role) {
    case 'ADMIN':
      return '/admin/dashboard';
    case 'AGENCY':
      return '/agency/dashboard';
    case 'STUDENT':
      return '/student/dashboard';
    default:
      return '/';
  }
}
