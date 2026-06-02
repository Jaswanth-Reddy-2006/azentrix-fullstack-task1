import React, { createContext, useContext, useState, useEffect } from 'react';
import type { Transaction, UserPreferences, BudgetContextType } from '../types';
import { useAuth } from './AuthContext';
import api from '../services/api';

const PREF_STORAGE_KEY = 'aura_budget_preferences';

const DEFAULT_PREFERENCES: UserPreferences = {
  theme: 'light',
  currency: '$',
  monthlyBudgetLimit: 3000,
  monthlySavingsGoal: 30, // 30% savings target
};

const BudgetContext = createContext<BudgetContextType | undefined>(undefined);

export const BudgetProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);

  const [preferences, setPreferences] = useState<UserPreferences>(() => {
    const saved = localStorage.getItem(PREF_STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Error parsing preferences from LocalStorage', e);
      }
    }
    return DEFAULT_PREFERENCES;
  });

  // Helper to map MongoDB _id to id for client component compatibility
  const mapTransaction = (tx: any): Transaction => ({
    ...tx,
    id: tx._id,
  });

  // Load transactions from Express backend when user is authenticated
  useEffect(() => {
    const fetchTransactions = async () => {
      if (isAuthenticated) {
        setLoading(true);
        try {
          const res = await api.get('/transactions');
          if (res.data && res.data.success) {
            const mapped = res.data.transactions.map(mapTransaction);
            setTransactions(mapped);
          }
        } catch (err) {
          console.error('Error loading transactions from backend', err);
        } finally {
          setLoading(false);
        }
      } else {
        setTransactions([]);
      }
    };

    fetchTransactions();
  }, [isAuthenticated]);

  // Sync preferences to LocalStorage and apply class
  useEffect(() => {
    localStorage.setItem(PREF_STORAGE_KEY, JSON.stringify(preferences));
    // Apply theme class
    if (preferences.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [preferences]);

  const addTransaction = async (t: Omit<Transaction, 'id'>) => {
    try {
      const res = await api.post('/transactions', t);
      if (res.data && res.data.success) {
        const newTx = mapTransaction(res.data.transaction);
        setTransactions((prev) => [newTx, ...prev]);
      }
    } catch (err: any) {
      throw new Error(err.response?.data?.message || 'Failed to add transaction record');
    }
  };

  const editTransaction = async (id: string, updatedTx: Omit<Transaction, 'id'>) => {
    try {
      const res = await api.put(`/transactions/${id}`, updatedTx);
      if (res.data && res.data.success) {
        const updated = mapTransaction(res.data.transaction);
        setTransactions((prev) =>
          prev.map((t) => (t.id === id ? updated : t))
        );
      }
    } catch (err: any) {
      throw new Error(err.response?.data?.message || 'Failed to update transaction record');
    }
  };

  const deleteTransaction = async (id: string) => {
    try {
      const res = await api.delete(`/transactions/${id}`);
      if (res.data && res.data.success) {
        setTransactions((prev) => prev.filter((t) => t.id !== id));
      }
    } catch (err: any) {
      throw new Error(err.response?.data?.message || 'Failed to delete transaction record');
    }
  };

  const clearAllTransactions = async () => {
    try {
      const res = await api.delete('/transactions');
      if (res.data && res.data.success) {
        setTransactions([]);
      }
    } catch (err: any) {
      throw new Error(err.response?.data?.message || 'Failed to clear database ledger');
    }
  };

  const updatePreferences = (newPrefs: Partial<UserPreferences>) => {
    setPreferences((prev) => ({
      ...prev,
      ...newPrefs,
    }));
  };

  return (
    <BudgetContext.Provider
      value={{
        transactions,
        preferences,
        loading,
        addTransaction,
        editTransaction,
        deleteTransaction,
        clearAllTransactions,
        updatePreferences,
      }}
    >
      {children}
    </BudgetContext.Provider>
  );
};

export const useBudget = () => {
  const context = useContext(BudgetContext);
  if (!context) {
    throw new Error('useBudget must be used within a BudgetProvider');
  }
  return context;
};
