import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  Plus,
  Edit2,
  Trash2,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  PlusCircle,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { transactionSchema, type TransactionInput } from '../../application/validation/transaction.validation';
import {
  useTransactions,
  useCreateTransaction,
  useUpdateTransaction,
  useDeleteTransaction,
} from '../../application/queries/useTransactionQueries';
import { useToastStore } from '../../application/store/toastStore';
import { usePreferencesStore } from '../../application/store/preferencesStore';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import type { Transaction } from '../../domain/models/transaction.model';
import { formatCurrency } from '../../utils/export';

export const Transactions: React.FC = () => {
  const { showToast } = useToastStore();

  // Filter States
  const [search, setSearch] = useState('');
  const [type, setType] = useState<'all' | 'income' | 'expense'>('all');
  const [category, setCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'latest' | 'oldest' | 'highest' | 'lowest'>('latest');
  const [page, setPage] = useState(1);
  const limit = 10;

  // Modal / Form States
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Build query filters
  const filters: any = {
    page,
    limit,
    sortBy,
  };
  if (search) filters.search = search;
  if (type !== 'all') filters.type = type;
  if (category !== 'all') filters.category = category;

  // React Query triggers
  const { data: queryData, isLoading } = useTransactions(filters);
  const createTxMutation = useCreateTransaction();
  const updateTxMutation = useUpdateTransaction();
  const deleteTxMutation = useDeleteTransaction();

  const transactions = queryData?.transactions || [];
  const total = queryData?.total || 0;
  const totalPages = queryData?.pages || 1;

  // Forms
  const {
    register: registerAdd,
    handleSubmit: handleSubmitAdd,
    reset: resetAdd,
    formState: { errors: errorsAdd },
  } = useForm<TransactionInput>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      title: '',
      amount: 0,
      type: 'expense',
      category: 'Other',
      date: new Date().toISOString().split('T')[0],
      notes: '',
    },
  });

  const {
    register: registerEdit,
    handleSubmit: handleSubmitEdit,
    reset: resetEdit,
    formState: { errors: errorsEdit },
  } = useForm<TransactionInput>({
    resolver: zodResolver(transactionSchema),
  });

  // Create Submit
  const onAddSubmit = async (data: any) => {
    try {
      await createTxMutation.mutateAsync(data);
      showToast('Transaction created successfully!', 'success');
      setIsAddModalOpen(false);
      resetAdd();
    } catch (err: any) {
      showToast(err.message || 'Creation failed', 'error');
    }
  };

  // Edit Submit
  const onEditSubmit = async (data: any) => {
    if (!editingTransaction) return;
    try {
      await updateTxMutation.mutateAsync({
        id: editingTransaction.id,
        data: {
          title: data.title,
          amount: Number(data.amount),
          type: data.type,
          category: data.category,
          date: data.date,
          notes: data.notes,
          isTaxDeductible: data.isTaxDeductible,
        },
      });
      showToast('Transaction updated successfully!', 'success');
      setEditingTransaction(null);
    } catch (err: any) {
      showToast(err.message || 'Update failed', 'error');
    }
  };

  // Delete Confirm
  const handleDelete = async (id: string) => {
    try {
      await deleteTxMutation.mutateAsync(id);
      showToast('Transaction removed successfully', 'success');
      setDeletingId(null);
    } catch (err: any) {
      showToast(err.message || 'Deletion failed', 'error');
    }
  };

  // Trigger Edit Mode
  const startEdit = (tx: Transaction) => {
    setEditingTransaction(tx);
    resetEdit({
      title: tx.title,
      amount: tx.amount,
      type: tx.type,
      category: tx.category,
      date: tx.date,
      notes: tx.notes || '',
      isTaxDeductible: tx.isTaxDeductible || false,
    });
  };

  const { categories } = usePreferencesStore();

  return (
    <div className="space-y-6">
      {/* 1. Header Area */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-slate-800 tracking-tight">Ledger Ledger</h1>
          <p className="text-xs text-slate-400 mt-1">Review, audit, and manage your complete historical transactions.</p>
        </div>
        <Button
          variant="primary"
          leftIcon={<Plus className="w-4 h-4" />}
          onClick={() => setIsAddModalOpen(true)}
          className="shadow-lg shadow-blue-500/15 cursor-pointer"
        >
          New Transaction
        </Button>
      </div>

      {/* 2. Filters Card */}
      <Card variant="flat" className="border-slate-100 shadow-sm" padding="md">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Text Search */}
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search ledger..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full bg-slate-50 hover:bg-slate-100/70 border border-slate-200 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 rounded-2xl py-3 pl-10 pr-4 text-xs font-semibold text-slate-700 transition-all placeholder-slate-400"
            />
          </div>

          {/* Type Filter */}
          <div className="relative">
            <select
              value={type}
              onChange={(e) => {
                setType(e.target.value as any);
                setPage(1);
              }}
              className="w-full bg-slate-50 border border-slate-200 focus:outline-none focus:border-blue-500 rounded-2xl py-3 px-4 text-xs font-semibold text-slate-700"
            >
              <option value="all">All Types</option>
              <option value="income">Income Only</option>
              <option value="expense">Expense Only</option>
            </select>
          </div>

          {/* Category Filter */}
          <div className="relative">
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              className="w-full bg-slate-50 border border-slate-200 focus:outline-none focus:border-blue-500 rounded-2xl py-3 px-4 text-xs font-semibold text-slate-700"
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Sort By */}
          <div className="relative">
            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value as any);
                setPage(1);
              }}
              className="w-full bg-slate-50 border border-slate-200 focus:outline-none focus:border-blue-500 rounded-2xl py-3 px-4 text-xs font-semibold text-slate-700"
            >
              <option value="latest">Sort: Latest</option>
              <option value="oldest">Sort: Oldest</option>
              <option value="highest">Sort: Highest Amount</option>
              <option value="lowest">Sort: Lowest Amount</option>
            </select>
          </div>

          {/* Reset Filters button */}
          <Button
            variant="secondary"
            onClick={() => {
              setSearch('');
              setType('all');
              setCategory('all');
              setSortBy('latest');
              setPage(1);
            }}
            className="w-full py-3 h-full cursor-pointer"
          >
            Clear Filters
          </Button>
        </div>
      </Card>

      {/* 3. Transactions Table Container */}
      <Card variant="flat" className="border-slate-100 shadow-sm overflow-hidden" padding="none">
        {isLoading ? (
          <div className="py-20 text-center text-xs font-bold text-slate-400 flex flex-col items-center gap-3">
            <div className="w-8 h-8 rounded-full border-2 border-slate-200 border-t-blue-600 animate-spin" />
            Fetching ledger history...
          </div>
        ) : transactions.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs font-semibold">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 bg-slate-50/50">
                  <th className="p-4 font-bold uppercase tracking-wider">Title</th>
                  <th className="p-4 font-bold uppercase tracking-wider">Type</th>
                  <th className="p-4 font-bold uppercase tracking-wider">Category</th>
                  <th className="p-4 font-bold uppercase tracking-wider">Date</th>
                  <th className="p-4 font-bold uppercase tracking-wider">Notes</th>
                  <th className="p-4 font-bold uppercase tracking-wider text-right">Amount</th>
                  <th className="p-4 font-bold uppercase tracking-wider text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => (
                  <tr key={tx.id} className="border-b border-slate-100 hover:bg-slate-50/20 transition-colors">
                    <td className="p-4 text-slate-800 font-bold max-w-xs truncate">{tx.title}</td>
                    <td className="p-4">
                      {tx.type === 'income' ? (
                        <span className="flex items-center gap-1 text-emerald-600">
                          <TrendingUp className="w-3.5 h-3.5" /> Inflow
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-slate-600">
                          <TrendingDown className="w-3.5 h-3.5" /> Outflow
                        </span>
                      )}
                    </td>
                    <td className="p-4">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full text-[10px]">
                          {tx.category}
                        </span>
                        {tx.isTaxDeductible && (
                          <span className="bg-emerald-50 text-emerald-600 border border-emerald-100 px-2 py-0.5 rounded-full text-[9px] font-bold">
                            Tax Deductible
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="p-4 text-slate-400">{tx.date}</td>
                    <td className="p-4 text-slate-400 max-w-xs truncate">{tx.notes || '-'}</td>
                    <td className={`p-4 text-right font-black ${tx.type === 'income' ? 'text-emerald-600' : 'text-slate-800'}`}>
                      {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                    </td>
                    <td className="p-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => startEdit(tx)}
                          className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-blue-600 cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setDeletingId(tx.id)}
                          className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-20 px-6 flex flex-col items-center gap-3">
            <PlusCircle className="w-12 h-12 text-slate-300 animate-pulse" />
            <div>
              <h4 className="text-xs font-bold text-slate-700">No records found</h4>
              <p className="text-[10px] text-slate-400 mt-1">Try modifying your query parameters or input a new transaction.</p>
            </div>
          </div>
        )}
      </Card>

      {/* 4. Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-between items-center bg-white border border-slate-100 p-4 rounded-3xl text-xs font-semibold text-slate-500 shadow-sm">
          <span>
            Showing page {page} of {totalPages} ({total} entries)
          </span>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<ChevronLeft className="w-4 h-4" />}
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
              className="cursor-pointer"
            >
              Prev
            </Button>
            <Button
              variant="secondary"
              size="sm"
              rightIcon={<ChevronRight className="w-4 h-4" />}
              disabled={page === totalPages}
              onClick={() => setPage(page + 1)}
              className="cursor-pointer"
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {/* Add Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsAddModalOpen(false)} />
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl p-6 shadow-2xl border border-slate-100 max-w-md w-full relative z-10 space-y-6"
          >
            <div>
              <h3 className="text-base font-bold text-slate-800">Add Transaction</h3>
              <p className="text-[10px] text-slate-400 mt-1">Record a new balance item inside your active ledger.</p>
            </div>

            <form onSubmit={handleSubmitAdd(onAddSubmit)} className="space-y-4">
              <Input
                label="Transaction Name"
                placeholder="Rent, Consulting Contract..."
                error={errorsAdd.title?.message}
                {...registerAdd('title', { required: 'Name is required' })}
              />

              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Amount ($)"
                  type="number"
                  step="0.01"
                  error={errorsAdd.amount?.message}
                  {...registerAdd('amount', { valueAsNumber: true, required: 'Amount is required' })}
                />
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Type</label>
                  <select
                    className="w-full border border-slate-200 rounded-2xl p-3 text-xs font-semibold focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20"
                    {...registerAdd('type')}
                  >
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Category</label>
                  <select
                    className="w-full border border-slate-200 rounded-2xl p-3 text-xs font-semibold focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20"
                    {...registerAdd('category')}
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <Input
                  label="Date"
                  type="date"
                  error={errorsAdd.date?.message}
                  {...registerAdd('date', { required: 'Date is required' })}
                />
              </div>

              <Input
                label="Notes (Optional)"
                placeholder="Add purchase details..."
                error={errorsAdd.notes?.message}
                {...registerAdd('notes')}
              />

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="isTaxDeductibleAdd"
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer"
                  {...registerAdd('isTaxDeductible')}
                />
                <label htmlFor="isTaxDeductibleAdd" className="text-[11px] font-semibold text-slate-600 cursor-pointer">
                  This transaction is Tax Deductible (Business Expense)
                </label>
              </div>

              <div className="flex gap-3 justify-end pt-4">
                <Button variant="secondary" type="button" onClick={() => setIsAddModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" type="submit" isLoading={createTxMutation.isPending}>
                  Add Transaction
                </Button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Edit Modal */}
      {editingTransaction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setEditingTransaction(null)} />
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl p-6 shadow-2xl border border-slate-100 max-w-md w-full relative z-10 space-y-6"
          >
            <div>
              <h3 className="text-base font-bold text-slate-800">Edit Transaction</h3>
              <p className="text-[10px] text-slate-400 mt-1">Modify properties of this historical ledger record.</p>
            </div>

            <form onSubmit={handleSubmitEdit(onEditSubmit)} className="space-y-4">
              <Input
                label="Transaction Name"
                placeholder="Rent, Contract..."
                error={errorsEdit.title?.message}
                {...registerEdit('title', { required: 'Name is required' })}
              />

              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Amount ($)"
                  type="number"
                  step="0.01"
                  error={errorsEdit.amount?.message}
                  {...registerEdit('amount', { valueAsNumber: true, required: 'Amount is required' })}
                />
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Type</label>
                  <select
                    className="w-full border border-slate-200 rounded-2xl p-3 text-xs font-semibold focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20"
                    {...registerEdit('type')}
                  >
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Category</label>
                  <select
                    className="w-full border border-slate-200 rounded-2xl p-3 text-xs font-semibold focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20"
                    {...registerEdit('category')}
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <Input
                  label="Date"
                  type="date"
                  error={errorsEdit.date?.message}
                  {...registerEdit('date', { required: 'Date is required' })}
                />
              </div>

              <Input
                label="Notes (Optional)"
                placeholder="Add purchase details..."
                error={errorsEdit.notes?.message}
                {...registerEdit('notes')}
              />

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="isTaxDeductibleEdit"
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer"
                  {...registerEdit('isTaxDeductible')}
                />
                <label htmlFor="isTaxDeductibleEdit" className="text-[11px] font-semibold text-slate-600 cursor-pointer">
                  This transaction is Tax Deductible (Business Expense)
                </label>
              </div>

              <div className="flex gap-3 justify-end pt-4">
                <Button variant="secondary" type="button" onClick={() => setEditingTransaction(null)}>
                  Cancel
                </Button>
                <Button variant="primary" type="submit" isLoading={updateTxMutation.isPending}>
                  Save Changes
                </Button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setDeletingId(null)} />
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl p-6 shadow-2xl border border-slate-100 max-w-sm w-full relative z-10 text-center space-y-5"
          >
            <div className="w-12 h-12 bg-rose-50 border border-rose-100 rounded-full flex items-center justify-center text-rose-500 mx-auto">
              <Trash2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800">Confirm Deletion</h3>
              <p className="text-[10px] text-slate-400 mt-1">
                Are you sure you want to delete this transaction? This action is permanent and cannot be undone.
              </p>
            </div>
            <div className="flex gap-3 justify-center pt-2">
              <Button variant="secondary" type="button" onClick={() => setDeletingId(null)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={() => handleDelete(deletingId)}
                isLoading={deleteTxMutation.isPending}
                className="bg-rose-600 hover:bg-rose-700 text-white border-transparent"
              >
                Delete
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default Transactions;
