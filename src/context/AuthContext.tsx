import React, { createContext, useContext, useState, useEffect } from 'react';
import type { User, AuthContextType } from '../types';
import api from '../services/api';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('aura_budget_token'));
  const [loading, setLoading] = useState(true);

  const isAuthenticated = !!user;

  // Auto-login: Validate token on startup
  useEffect(() => {
    const fetchUser = async () => {
      const savedToken = localStorage.getItem('aura_budget_token');
      if (savedToken) {
        try {
          const res = await api.get('/auth/me');
          if (res.data && res.data.success) {
            setUser(res.data.user);
            setToken(savedToken);
          } else {
            // Token expired/invalid
            handleLogout();
          }
        } catch (err) {
          console.error('Auto-login failed', err);
          handleLogout();
        }
      }
      setLoading(false);
    };

    fetchUser();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const res = await api.post('/auth/login', { email, password });
      if (res.data && res.data.success) {
        const { token: userToken, user: userData } = res.data;
        localStorage.setItem('aura_budget_token', userToken);
        setToken(userToken);
        setUser(userData);
      }
    } catch (err: any) {
      throw new Error(err.response?.data?.message || 'Invalid email or password');
    }
  };

  const register = async (name: string, email: string, password: string, confirmPassword: string) => {
    try {
      const res = await api.post('/auth/register', { name, email, password, confirmPassword });
      if (res.data && res.data.success) {
        const { token: userToken, user: userData } = res.data;
        localStorage.setItem('aura_budget_token', userToken);
        setToken(userToken);
        setUser(userData);
      }
    } catch (err: any) {
      throw new Error(err.response?.data?.message || 'Registration failed');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('aura_budget_token');
    setToken(null);
    setUser(null);
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (err) {
      console.warn('Backend logout call failed, cleaning up client state anyway');
    } finally {
      handleLogout();
    }
  };

  const updateProfile = async (name: string, email: string, avatar?: string) => {
    try {
      const res = await api.put('/auth/update-profile', { name, email, avatar });
      if (res.data && res.data.success) {
        setUser(res.data.user);
      }
    } catch (err: any) {
      throw new Error(err.response?.data?.message || 'Failed to update profile');
    }
  };

  const changePassword = async (currentPassword: string, newPassword: string, confirmPassword: string) => {
    try {
      await api.put('/auth/change-password', { currentPassword, newPassword, confirmPassword });
    } catch (err: any) {
      throw new Error(err.response?.data?.message || 'Failed to change password');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        loading,
        login,
        register,
        logout,
        updateProfile,
        changePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
