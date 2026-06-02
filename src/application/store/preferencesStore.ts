import { create } from 'zustand';

export const DEFAULT_CATEGORIES = [
  'Salary',
  'Freelancing',
  'Business',
  'Investments',
  'Gifts',
  'Food',
  'Transportation',
  'Shopping',
  'Entertainment',
  'Education',
  'Health',
  'Bills',
  'Travel',
  'Other',
];

export interface PreferencesState {
  theme: 'light' | 'dark';
  currency: string;
  monthlyBudgetLimit: number;
  monthlySavingsGoal: number; // percentage, e.g. 30
  categories: string[];
  
  updatePreferences: (prefs: Partial<Omit<PreferencesState, 'updatePreferences' | 'resetDefaultData' | 'addCategory' | 'removeCategory'>>) => void;
  addCategory: (category: string) => void;
  removeCategory: (category: string) => void;
  resetDefaultData: () => void;
}

const DEFAULT_PREFERENCES = {
  theme: 'light' as const,
  currency: '$',
  monthlyBudgetLimit: 3000,
  monthlySavingsGoal: 30,
  categories: [...DEFAULT_CATEGORIES],
};

export const usePreferencesStore = create<PreferencesState>((set, get) => {
  // Initialize preferences from localStorage
  let initialPrefs: {
    theme: 'light' | 'dark';
    currency: string;
    monthlyBudgetLimit: number;
    monthlySavingsGoal: number;
    categories: string[];
  } = { ...DEFAULT_PREFERENCES, categories: [...DEFAULT_CATEGORIES] };

  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem('budgetflow_preferences');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        initialPrefs = {
          ...DEFAULT_PREFERENCES,
          ...parsed,
          categories: parsed.categories && Array.isArray(parsed.categories) ? parsed.categories : [...DEFAULT_CATEGORIES],
        };
      } catch (e) {
        console.error('Failed to parse preferences from localStorage', e);
      }
    }
  }

  // Apply theme class on load
  if (typeof window !== 'undefined') {
    if (initialPrefs.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }

  const persistState = () => {
    const state = get();
    const { updatePreferences, resetDefaultData, addCategory, removeCategory, ...serializableState } = state as any;
    localStorage.setItem('budgetflow_preferences', JSON.stringify(serializableState));
  };

  return {
    ...initialPrefs,

    updatePreferences: (prefs) => {
      set(() => {
        // Apply theme class
        if (prefs.theme) {
          if (prefs.theme === 'dark') {
            document.documentElement.classList.add('dark');
          } else {
            document.documentElement.classList.remove('dark');
          }
        }
        
        return prefs;
      });
      // persist after state update
      setTimeout(persistState, 0);
    },

    addCategory: (category: string) => {
      const trimmed = category.trim();
      if (!trimmed) return;
      
      set((state) => {
        if (state.categories.includes(trimmed)) return {};
        return { categories: [...state.categories, trimmed] };
      });
      setTimeout(persistState, 0);
    },

    removeCategory: (category: string) => {
      set((state) => {
        // Don't allow removing 'Other' — it's the fallback
        if (category === 'Other') return {};
        return { categories: state.categories.filter(c => c !== category) };
      });
      setTimeout(persistState, 0);
    },

    resetDefaultData: () => {
      localStorage.setItem('budgetflow_preferences', JSON.stringify(DEFAULT_PREFERENCES));
      document.documentElement.classList.remove('dark');
      set({ ...DEFAULT_PREFERENCES, categories: [...DEFAULT_CATEGORIES] });
    },
  };
});

export default usePreferencesStore;
