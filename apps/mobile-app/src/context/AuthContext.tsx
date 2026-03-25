import React, { createContext, useContext, ReactNode } from 'react';
import { useAuthStore } from '../store/authStore';
import axios from 'axios';

const API_URL = 'http://10.0.2.2:3000'; // Android emulator localhost

interface AuthUser {
  id: string;
  email: string;
  name: string;
}

interface AuthResponse {
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
}

interface AuthContextType {
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, name: string) => Promise<void>;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { setAuth, logout } = useAuthStore();

  const signIn = async (email: string, password: string) => {
    const response = await axios.post<AuthResponse>(`${API_URL}/auth/sign-in`, {
      email,
      password,
    });
    
    const { user, accessToken, refreshToken } = response.data;
    setAuth(user, accessToken, refreshToken);
  };

  const signUp = async (email: string, password: string, name: string) => {
    const response = await axios.post<AuthResponse>(`${API_URL}/auth/sign-up`, {
      email,
      password,
      name,
    });
    
    const { user, accessToken, refreshToken } = response.data;
    setAuth(user, accessToken, refreshToken);
  };

  const signOut = () => {
    logout();
  };

  return (
    <AuthContext.Provider value={{ signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
