export type TransactionType = 'income' | 'expense';

export type IncomeCategory =
  | 'Salary'
  | 'Freelancing'
  | 'Business'
  | 'Investments'
  | 'Gifts'
  | 'Other';

export type ExpenseCategory =
  | 'Food'
  | 'Transportation'
  | 'Shopping'
  | 'Entertainment'
  | 'Education'
  | 'Health'
  | 'Bills'
  | 'Travel'
  | 'Other';

export type TransactionCategory = IncomeCategory | ExpenseCategory;

export interface Transaction {
  id: string; // Map from _id in client state
  _id?: string; // MongoDB original ID
  title: string;
  amount: number;
  type: TransactionType;
  category: TransactionCategory;
  date: string;
  notes?: string;
}

export interface UserPreferences {
  theme: 'light' | 'dark';
  currency: string;
  monthlyBudgetLimit: number;
  monthlySavingsGoal: number;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  avatar?: string;
  createdAt: string;
}

export interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, confirmPassword: string) => Promise<void>;
  logout: () => void;
  updateProfile: (name: string, email: string, avatar?: string) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string, confirmPassword: string) => Promise<void>;
}

export interface BudgetContextType {
  transactions: Transaction[];
  preferences: UserPreferences;
  loading: boolean; // Add loading state for network transactions
  addTransaction: (t: Omit<Transaction, 'id'>) => Promise<void>;
  editTransaction: (id: string, t: Omit<Transaction, 'id'>) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  clearAllTransactions: () => Promise<void>;
  updatePreferences: (pref: Partial<UserPreferences>) => void;
}
