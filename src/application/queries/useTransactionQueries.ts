import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { TransactionRepository } from '../../infrastructure/repositories/transaction.repository.impl';
import type { TransactionFilters } from '../../domain/repositories/transaction.repository';
import type { Transaction } from '../../domain/models/transaction.model';

const repo = new TransactionRepository();

/**
 * Hook to retrieve a paginated and filtered list of transactions.
 */
export const useTransactions = (filters: TransactionFilters) => {
  return useQuery({
    queryKey: ['transactions', filters],
    queryFn: () => repo.getAll(filters),
  });
};

/**
 * Hook to retrieve user financial statistics for a given date range.
 */
export const useTransactionStats = (startDate?: string, endDate?: string) => {
  return useQuery({
    queryKey: ['transaction-stats', startDate, endDate],
    queryFn: () => repo.getStats(startDate, endDate),
  });
};

/**
 * Mutation hook to create a new transaction record.
 * Automatically invalidates active transaction tables and dashboard metrics.
 */
export const useCreateTransaction = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (transaction: Omit<Transaction, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) =>
      repo.create(transaction),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['transaction-stats'] });
    },
  });
};

/**
 * Mutation hook to update an existing transaction.
 */
export const useUpdateTransaction = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: Partial<Omit<Transaction, 'id' | 'userId' | 'createdAt' | 'updatedAt'>>;
    }) => repo.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['transaction-stats'] });
    },
  });
};

/**
 * Mutation hook to delete a transaction.
 */
export const useDeleteTransaction = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => repo.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['transaction-stats'] });
    },
  });
};

/**
 * Mutation hook to clear all transactions.
 */
export const useClearAllTransactions = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => repo.clearAll(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['transaction-stats'] });
    },
  });
};

/**
 * Mutation hook to seed sample transactions for demo purposes.
 */
export const useSeedTransactions = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => repo.seedTransactions(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['transaction-stats'] });
    },
  });
};
