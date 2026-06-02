import React, { useState, useMemo } from 'react';
import {
  Filter,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  Edit2,
  XCircle,
} from 'lucide-react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { EmptyState } from '../components/EmptyState';
import { CategoryBadge } from '../components/CategoryBadge';
import { useBudget } from '../context/BudgetContext';
import type { TransactionCategory, TransactionType } from '../types';

interface TransactionsProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onAddTransactionClick: () => void;
  onEditTransactionClick: (id: string) => void;
  onDeleteTransactionClick: (id: string) => void;
}

const ALL_CATEGORIES: TransactionCategory[] = [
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

export const Transactions: React.FC<TransactionsProps> = ({
  searchQuery,
  setSearchQuery,
  onAddTransactionClick,
  onEditTransactionClick,
  onDeleteTransactionClick,
}) => {
  const { transactions, preferences, loading } = useBudget();

  // Filters State
  const [filterType, setFilterType] = useState<TransactionType | 'all'>('all');
  const [filterCategory, setFilterCategory] = useState<TransactionCategory | 'all'>('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [sortBy, setSortBy] = useState<'latest' | 'oldest' | 'highest' | 'lowest'>('latest');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  if (loading) {
    return (
      <div className="space-y-6 page-container">
        {/* Header Skeleton */}
        <div className="flex justify-between items-center">
          <div className="space-y-2">
            <div className="h-8 w-48 bg-slate-200 rounded-xl animate-pulse" />
            <div className="h-3 w-64 bg-slate-200 rounded-lg animate-pulse" />
          </div>
          <div className="h-10 w-36 bg-slate-200 rounded-xl animate-pulse" />
        </div>

        {/* Filter Panel Skeleton */}
        <div className="h-24 bg-white/60 border border-slate-100 rounded-2xl animate-pulse" />

        {/* Ledger Skeleton */}
        <div className="bg-white border border-slate-100 rounded-2xl p-6 space-y-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="flex justify-between items-center pb-4 border-b border-slate-100 last:border-0 last:pb-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-slate-200 rounded-xl animate-pulse" />
                <div className="space-y-1.5">
                  <div className="h-4 w-32 bg-slate-200 rounded-lg animate-pulse" />
                  <div className="h-3 w-20 bg-slate-200 rounded-md animate-pulse" />
                </div>
              </div>
              <div className="space-y-1.5 text-right">
                <div className="h-4 w-16 bg-slate-200 rounded-lg animate-pulse" />
                <div className="h-3 w-12 bg-slate-200 rounded-md animate-pulse ml-auto" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Reset filters
  const handleResetFilters = () => {
    setFilterType('all');
    setFilterCategory('all');
    setStartDate('');
    setEndDate('');
    setSortBy('latest');
    setSearchQuery('');
    setCurrentPage(1);
  };

  // Filtered & Sorted Transactions
  const processedTransactions = useMemo(() => {
    let result = [...transactions];

    // 1. Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q) ||
          (t.notes && t.notes.toLowerCase().includes(q))
      );
    }

    // 2. Filter Type
    if (filterType !== 'all') {
      result = result.filter((t) => t.type === filterType);
    }

    // 3. Filter Category
    if (filterCategory !== 'all') {
      result = result.filter((t) => t.category === filterCategory);
    }

    // 4. Date Range
    if (startDate) {
      result = result.filter((t) => t.date >= startDate);
    }
    if (endDate) {
      result = result.filter((t) => t.date <= endDate);
    }

    // 5. Sorting
    result.sort((a, b) => {
      if (sortBy === 'latest') {
        return b.date.localeCompare(a.date);
      } else if (sortBy === 'oldest') {
        return a.date.localeCompare(b.date);
      } else if (sortBy === 'highest') {
        return b.amount - a.amount;
      } else {
        return a.amount - b.amount;
      }
    });

    return result;
  }, [transactions, searchQuery, filterType, filterCategory, startDate, endDate, sortBy]);

  // Paginated Transactions
  const paginatedTransactions = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return processedTransactions.slice(startIndex, startIndex + itemsPerPage);
  }, [processedTransactions, currentPage]);

  const totalPages = Math.ceil(processedTransactions.length / itemsPerPage);

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  return (
    <div className="space-y-6 page-container">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-slate-800 tracking-tight">
            Transaction Ledger
          </h2>
          <p className="text-slate-400 text-xs mt-1">
            Search, filter, and review all financial records.
          </p>
        </div>
        <Button
          variant="primary"
          leftIcon={<Plus className="w-4 h-4" />}
          onClick={onAddTransactionClick}
        >
          Add Transaction
        </Button>
      </div>

      {/* Advanced Filter Panel */}
      <Card variant="glass" className="space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-100/50">
          <Filter className="w-4 h-4 text-slate-400" />
          <span className="text-xs font-bold text-slate-700">Filter & Sort Settings</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {/* Type Filter */}
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Transaction Type</span>
            <select
              value={filterType}
              onChange={(e) => {
                setFilterType(e.target.value as any);
                setCurrentPage(1);
              }}
              className="w-full bg-white/70 border border-slate-200/80 rounded-xl py-2 px-3 text-xs font-medium text-slate-700 cursor-pointer focus:outline-none"
            >
              <option value="all">All Types</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
          </div>

          {/* Category Filter */}
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Category</span>
            <select
              value={filterCategory}
              onChange={(e) => {
                setFilterCategory(e.target.value as any);
                setCurrentPage(1);
              }}
              className="w-full bg-white/70 border border-slate-200/80 rounded-xl py-2 px-3 text-xs font-medium text-slate-700 cursor-pointer focus:outline-none"
            >
              <option value="all">All Categories</option>
              {ALL_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Date Start */}
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">From Date</span>
            <div className="relative">
              <input
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full bg-white/70 border border-slate-200/80 rounded-xl py-2 px-3 text-xs font-medium text-slate-700 focus:outline-none"
              />
            </div>
          </div>

          {/* Date End */}
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">To Date</span>
            <div className="relative">
              <input
                type="date"
                value={endDate}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full bg-white/70 border border-slate-200/80 rounded-xl py-2 px-3 text-xs font-medium text-slate-700 focus:outline-none"
              />
            </div>
          </div>

          {/* Sort By */}
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Sort Order</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full bg-white/70 border border-slate-200/80 rounded-xl py-2 px-3 text-xs font-medium text-slate-700 cursor-pointer focus:outline-none"
            >
              <option value="latest">Latest First</option>
              <option value="oldest">Oldest First</option>
              <option value="highest">Highest Amount</option>
              <option value="lowest">Lowest Amount</option>
            </select>
          </div>
        </div>

        {/* Clear filters shortcut */}
        {(filterType !== 'all' || filterCategory !== 'all' || startDate || endDate || sortBy !== 'latest' || searchQuery) && (
          <div className="flex justify-end pt-1">
            <button
              onClick={handleResetFilters}
              className="text-[10px] text-primary-indigo hover:underline flex items-center gap-1 font-semibold cursor-pointer"
            >
              <XCircle className="w-3.5 h-3.5" /> Clear active filters
            </button>
          </div>
        )}
      </Card>

      {/* Ledger Content */}
      <Card variant="glass" padding="none" className="overflow-hidden">
        {processedTransactions.length === 0 ? (
          <div className="p-12">
            <EmptyState
              title="No records match filters"
              description="Try adjusting your keyword search, selecting a wider date range, or adding a new transaction."
              actionText="Reset Filters"
              onAction={handleResetFilters}
            />
          </div>
        ) : (
          <div className="flex flex-col h-full">
            {/* 1. Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/50 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    <th className="py-4 px-6">Transaction</th>
                    <th className="py-4 px-4">Category</th>
                    <th className="py-4 px-4">Date</th>
                    <th className="py-4 px-4 text-right">Amount</th>
                    <th className="py-4 px-6 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedTransactions.map((tx) => {
                    const isIncome = tx.type === 'income';
                    return (
                      <tr
                        key={tx.id}
                        className="group hover:bg-slate-50/40 transition-colors duration-150"
                      >
                        {/* Title & Notes */}
                        <td className="py-4.5 px-6 max-w-xs">
                          <p className="text-xs font-semibold text-slate-700 truncate">
                            {tx.title}
                          </p>
                          {tx.notes && (
                            <p className="text-[10px] text-slate-400 mt-1 max-w-[250px] truncate">
                              {tx.notes}
                            </p>
                          )}
                        </td>

                        {/* Category */}
                        <td className="py-4.5 px-4">
                          <CategoryBadge category={tx.category} />
                        </td>

                        {/* Date */}
                        <td className="py-4.5 px-4 text-slate-500 text-xs font-medium">
                          {new Date(tx.date).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </td>

                        {/* Amount */}
                        <td className="py-4.5 px-4 text-right">
                          <span className={`text-xs font-bold ${isIncome ? 'text-accent-emerald' : 'text-expense-red'}`}>
                            {isIncome ? '+' : '-'}{preferences.currency}
                            {tx.amount.toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="py-4.5 px-6">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => onEditTransactionClick(tx.id)}
                              className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 border border-transparent hover:border-indigo-100 rounded-xl transition-all cursor-pointer"
                              title="Edit transaction"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => onDeleteTransactionClick(tx.id)}
                              className="p-1.5 text-slate-400 hover:text-expense-red hover:bg-red-50 border border-transparent hover:border-red-100 rounded-xl transition-all cursor-pointer"
                              title="Delete transaction"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* 2. Mobile Card List */}
            <div className="md:hidden divide-y divide-slate-100">
              {paginatedTransactions.map((tx) => {
                const isIncome = tx.type === 'income';
                return (
                  <div key={tx.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="text-xs font-bold text-slate-700 leading-tight">
                          {tx.title}
                        </h4>
                        <p className="text-[10px] text-slate-400 mt-1">
                          {new Date(tx.date).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </p>
                      </div>
                      <span className={`text-xs font-bold shrink-0 ${isIncome ? 'text-accent-emerald' : 'text-expense-red'}`}>
                        {isIncome ? '+' : '-'}{preferences.currency}
                        {tx.amount.toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </span>
                    </div>

                    {tx.notes && (
                      <p className="text-[10px] text-slate-400 bg-slate-50/50 rounded-xl p-2.5 border border-slate-100/50">
                        {tx.notes}
                      </p>
                    )}

                    <div className="flex items-center justify-between gap-4 pt-1">
                      <CategoryBadge category={tx.category} />
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => onEditTransactionClick(tx.id)}
                          className="flex items-center gap-1 text-[10px] font-semibold text-primary-indigo"
                        >
                          <Edit2 className="w-3.5 h-3.5" /> Edit
                        </button>
                        <button
                          onClick={() => onDeleteTransactionClick(tx.id)}
                          className="flex items-center gap-1 text-[10px] font-semibold text-expense-red"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-slate-100 px-6 py-4 bg-slate-50/20">
                <span className="text-[10px] text-slate-400 font-semibold uppercase">
                  Page {currentPage} of {totalPages} ({processedTransactions.length} records)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="p-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-500 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="p-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-500 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </Card>
    </div>
  );
};
