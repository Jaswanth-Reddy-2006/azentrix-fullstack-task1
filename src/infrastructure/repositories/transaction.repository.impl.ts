import type { ITransactionRepository, TransactionFilters, PaginatedTransactions, TransactionStats } from '../../domain/repositories/transaction.repository';
import type { Transaction } from '../../domain/models/transaction.model';
import { apiClient } from '../api/api-client';

export class TransactionRepository implements ITransactionRepository {
  async create(transaction: Omit<Transaction, 'id' | 'userId' | 'createdAt' | 'updatedAt'>): Promise<Transaction> {
    const response = await apiClient.post('/transactions', transaction);
    return response.data.data || response.data;
  }

  async getAll(filters: TransactionFilters): Promise<PaginatedTransactions> {
    const response = await apiClient.get('/transactions', { params: filters });
    return response.data.data || response.data;
  }

  async getById(id: string): Promise<Transaction> {
    const response = await apiClient.get(`/transactions/${id}`);
    return response.data.data || response.data;
  }

  async update(
    id: string,
    transaction: Partial<Omit<Transaction, 'id' | 'userId' | 'createdAt' | 'updatedAt'>>
  ): Promise<Transaction> {
    const response = await apiClient.put(`/transactions/${id}`, transaction);
    return response.data.data || response.data;
  }

  async delete(id: string): Promise<void> {
    await apiClient.delete(`/transactions/${id}`);
  }

  async clearAll(): Promise<void> {
    await apiClient.delete('/transactions');
  }

  async seedTransactions(): Promise<{ count: number }> {
    const response = await apiClient.post('/transactions/seed');
    return response.data.data || response.data;
  }

  async getStats(startDate?: string, endDate?: string): Promise<TransactionStats> {
    const response = await apiClient.get('/transactions/stats', { params: { startDate, endDate } });
    return response.data.data || response.data;
  }
}
export default TransactionRepository;
