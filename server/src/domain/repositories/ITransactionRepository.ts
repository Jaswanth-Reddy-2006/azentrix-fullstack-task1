import type { Transaction } from '../entities/Transaction.js';

export interface TransactionFilters {
  category?: string;
  type?: 'income' | 'expense';
  startDate?: string;
  endDate?: string;
  search?: string;
  limit?: number;
  skip?: number;
  sortBy?: 'latest' | 'oldest' | 'highest' | 'lowest';
}

export interface ITransactionRepository {
  findById(id: string): Promise<Transaction | null>;
  findByUserId(userId: string, filters: TransactionFilters): Promise<Transaction[]>;
  countByUserId(userId: string, filters: Omit<TransactionFilters, 'limit' | 'skip' | 'sortBy'>): Promise<number>;
  create(transaction: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>): Promise<Transaction>;
  update(id: string, transaction: Partial<Transaction>): Promise<Transaction | null>;
  delete(id: string): Promise<boolean>;
  clearAllByUserId(userId: string): Promise<boolean>;
  getAggregatedStats(userId: string, startDate: string, endDate: string): Promise<{
    totalIncome: number;
    totalExpenses: number;
    categoryBreakdown: { category: string; amount: number; type: 'income' | 'expense' }[];
  }>;
}
