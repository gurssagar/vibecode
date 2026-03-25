import { create } from "zustand";

interface AuthState {
  isAuthenticated: boolean;
  user: {
    id: string;
    email: string;
    name: string;
  } | null;
  token: string | null;
  refreshToken: string | null;
  deviceId: string | null;

  setAuth: (user: any, token: string, refreshToken?: string) => void;
  setDeviceId: (deviceId: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()((set) => ({
  isAuthenticated: false,
  user: null,
  token: null,
  refreshToken: null,
  deviceId: null,

  setAuth: (user, token, refreshToken) =>
    set({
      isAuthenticated: true,
      user,
      token,
      refreshToken: refreshToken || null,
    }),

  setDeviceId: (deviceId) => set({ deviceId }),

  logout: () =>
    set({
      isAuthenticated: false,
      user: null,
      token: null,
      refreshToken: null,
    }),
}));
