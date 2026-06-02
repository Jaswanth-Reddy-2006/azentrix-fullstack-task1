import { create } from 'zustand';
import type { User } from '../../domain/models/user.model';
import { AuthRepository } from '../../infrastructure/repositories/auth.repository.impl';

const authRepository = new AuthRepository();

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  twoFactorToken: string | null;
  error: string | null;
  
  initialize: () => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  login: (email: string, password: string) => Promise<{ requireTwoFactor: boolean; twoFactorToken?: string } | void>;
  verifyTwoFactor: (code: string, twoFactorToken: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (user: User) => void;
  setError: (error: string | null) => void;
  
  updateProfile: (name: string, email: string, avatar?: string) => Promise<void>;
  changePassword: (currentPass: string, newPass: string) => Promise<void>;
  setupTwoFactor: () => Promise<{ secret: string; otpauthUrl: string }>;
  confirmTwoFactor: (code: string) => Promise<void>;
  disableTwoFactor: (code: string) => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => {
  // Listen to external logout event dispatched by API client on authentication failure
  if (typeof window !== 'undefined') {
    window.addEventListener('auth:logout', () => {
      set({ user: null, isAuthenticated: false, twoFactorToken: null });
    });
  }

  return {
    user: null,
    isAuthenticated: false,
    isLoading: true,
    twoFactorToken: null,
    error: null,

    initialize: async () => {
      set({ isLoading: true, error: null });
      
      // Intercept Google OAuth parameters in URL if redirecting back
      if (typeof window !== 'undefined' && window.location.search) {
        const params = new URLSearchParams(window.location.search);
        const token = params.get('token');
        const refreshToken = params.get('refreshToken');
        if (token && refreshToken) {
          localStorage.setItem('budgetflow_access_token', token);
          localStorage.setItem('budgetflow_refresh_token', refreshToken);
          
          // Clean parameters to keep URL address bar pristine
          const newUrl = window.location.pathname + window.location.hash;
          window.history.replaceState({}, document.title, newUrl);
        }
      }

      const accessToken = localStorage.getItem('budgetflow_access_token');
      if (!accessToken) {
        set({ isLoading: false, isAuthenticated: false });
        return;
      }

      try {
        const user = await authRepository.getCurrentUser();
        set({ user, isAuthenticated: true, isLoading: false });
      } catch (err: any) {
        set({ isLoading: false, isAuthenticated: false });
        localStorage.removeItem('budgetflow_access_token');
        localStorage.removeItem('budgetflow_refresh_token');
      }
    },

    register: async (name, email, password) => {
      set({ isLoading: true, error: null });
      try {
        const response = await authRepository.register(name, email, password);
        localStorage.setItem('budgetflow_access_token', response.accessToken);
        localStorage.setItem('budgetflow_refresh_token', response.refreshToken);
        set({ user: response.user, isAuthenticated: true, isLoading: false });
      } catch (err: any) {
        const msg = err.message || 'Registration failed';
        set({ error: msg, isLoading: false });
        throw new Error(msg);
      }
    },

    login: async (email, password) => {
      set({ isLoading: true, error: null });
      try {
        const response = await authRepository.login(email, password);
        
        if (response.requireTwoFactor) {
          set({ twoFactorToken: response.twoFactorToken || null, isLoading: false });
          return { requireTwoFactor: true, twoFactorToken: response.twoFactorToken };
        }

        localStorage.setItem('budgetflow_access_token', response.accessToken);
        localStorage.setItem('budgetflow_refresh_token', response.refreshToken);
        set({ user: response.user, isAuthenticated: true, isLoading: false });
        return { requireTwoFactor: false };
      } catch (err: any) {
        const msg = err.message || 'Login failed';
        set({ error: msg, isLoading: false });
        throw new Error(msg);
      }
    },

    verifyTwoFactor: async (code, twoFactorToken) => {
      set({ isLoading: true, error: null });
      try {
        const response = await authRepository.verifyTwoFactor(code, twoFactorToken);
        localStorage.setItem('budgetflow_access_token', response.accessToken);
        localStorage.setItem('budgetflow_refresh_token', response.refreshToken);
        set({ user: response.user, isAuthenticated: true, twoFactorToken: null, isLoading: false });
      } catch (err: any) {
        const msg = err.message || 'Invalid two-factor code';
        set({ error: msg, isLoading: false });
        throw new Error(msg);
      }
    },

    logout: async () => {
      set({ isLoading: true });
      try {
        await authRepository.logout();
      } catch (err) {
        console.warn('Backend logout failed', err);
      } finally {
        localStorage.removeItem('budgetflow_access_token');
        localStorage.removeItem('budgetflow_refresh_token');
        set({ user: null, isAuthenticated: false, twoFactorToken: null, isLoading: false });
      }
    },

    updateUser: (user) => set({ user }),
    setError: (error) => set({ error }),

    updateProfile: async (name, email, avatar) => {
      set({ isLoading: true, error: null });
      try {
        const updatedUser = await authRepository.updateProfile(name, email, avatar);
        set({ user: updatedUser, isLoading: false });
      } catch (err: any) {
        const msg = err.message || 'Profile update failed';
        set({ error: msg, isLoading: false });
        throw new Error(msg);
      }
    },

    changePassword: async (currentPass, newPass) => {
      set({ isLoading: true, error: null });
      try {
        await authRepository.changePassword(currentPass, newPass);
        set({ isLoading: false });
      } catch (err: any) {
        const msg = err.message || 'Password update failed';
        set({ error: msg, isLoading: false });
        throw new Error(msg);
      }
    },

    setupTwoFactor: async () => {
      set({ isLoading: true, error: null });
      try {
        const response = await authRepository.setupTwoFactor();
        set({ isLoading: false });
        return response;
      } catch (err: any) {
        const msg = err.message || 'Failed to initiate 2FA setup';
        set({ error: msg, isLoading: false });
        throw new Error(msg);
      }
    },

    confirmTwoFactor: async (code) => {
      set({ isLoading: true, error: null });
      try {
        const updatedUser = await authRepository.confirmTwoFactor(code);
        set({ user: updatedUser, isLoading: false });
      } catch (err: any) {
        const msg = err.message || 'Verification of 2FA code failed';
        set({ error: msg, isLoading: false });
        throw new Error(msg);
      }
    },

    disableTwoFactor: async (code) => {
      set({ isLoading: true, error: null });
      try {
        const updatedUser = await authRepository.disableTwoFactor(code);
        set({ user: updatedUser, isLoading: false });
      } catch (err: any) {
        const msg = err.message || 'Disabling of 2FA failed';
        set({ error: msg, isLoading: false });
        throw new Error(msg);
      }
    },
  };
});
export default useAuthStore;
