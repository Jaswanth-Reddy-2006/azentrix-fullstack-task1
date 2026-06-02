import type { Transaction, TransactionType } from '../models/transaction.model';

export interface TransactionFilters {
  category?: string;
  type?: TransactionType;
  startDate?: string;
  endDate?: string;
  search?: string;
  sortBy?: 'latest' | 'oldest' | 'highest' | 'lowest';
  page?: number;
  limit?: number;
}

export interface PaginatedTransactions {
  transactions: Transaction[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export interface TransactionStats {
  totalIncome: number;
  totalExpenses: number;
  categoryBreakdown: { category: string; amount: number; type: TransactionType }[];
}

export interface ITransactionRepository {
  create(transaction: Omit<Transaction, 'id' | 'userId' | 'createdAt' | 'updatedAt'>): Promise<Transaction>;
  getAll(filters: TransactionFilters): Promise<PaginatedTransactions>;
  getById(id: string): Promise<Transaction>;
  update(id: string, transaction: Partial<Omit<Transaction, 'id' | 'userId' | 'createdAt' | 'updatedAt'>>): Promise<Transaction>;
  delete(id: string): Promise<void>;
  clearAll(): Promise<void>;
  seedTransactions(): Promise<{ count: number }>;
  getStats(startDate?: string, endDate?: string): Promise<TransactionStats>;
}
