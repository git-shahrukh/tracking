import { create } from "zustand";
import { authApi } from "../api/auth.api";
import { AuthUser } from "../types/auth.types";
import { secureStorage } from "../../../core/storage/secure-storage";

interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  restoreSession: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  login: async (email, password) => {
    const result = await authApi.login({ email, password });
    const user = {
      ...result.data.user,
      role: result.data.user.role ?? result.data.role ?? result.role,
    };

    await secureStorage.saveToken(result.data.token);
    await secureStorage.saveUser(user);

    set({
      user,
      isAuthenticated: true,
    });
  },

  logout: async () => {
    try {
      await authApi.logout();
    } finally {
      await secureStorage.clear();

      set({
        user: null,
        isAuthenticated: false,
      });
    }
  },

  restoreSession: async () => {
    try {
      const token = await secureStorage.getToken();
      const user = await secureStorage.getUser();

      set({
        user: token && user ? user : null,
        isAuthenticated: Boolean(token && user),
      });
    } finally {
      set({ isLoading: false });
    }
  },
}));
