import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AgentState {
  deviceId: string;
  serverUrl: string;
  token: string | null;
  isConnected: boolean;
  setDeviceId: (id: string) => void;
  setServerUrl: (url: string) => void;
  setToken: (token: string | null) => void;
  setIsConnected: (connected: boolean) => void;
}

export const useAgentStore = create<AgentState>()(
  persist(
    (set) => ({
      deviceId: '',
      serverUrl: process.env.NEXT_PUBLIC_RELAY_URL || 'ws://localhost:3000',
      token: null,
      isConnected: false,
      setDeviceId: (deviceId) => set({ deviceId }),
      setServerUrl: (serverUrl) => set({ serverUrl }),
      setToken: (token) => set({ token }),
      setIsConnected: (isConnected) => set({ isConnected }),
    }),
    {
      name: 'devlink-agent-storage',
    }
  )
);
