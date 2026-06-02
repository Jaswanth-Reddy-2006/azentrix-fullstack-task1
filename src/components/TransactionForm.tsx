import React, { useState, useEffect } from 'react';
import { Button } from './Button';
import type { Transaction, TransactionType, TransactionCategory } from '../types';

interface TransactionFormProps {
  onSubmit: (tx: Omit<Transaction, 'id'>) => void;
  initialValues?: Transaction | null;
  onCancel: () => void;
}

const INCOME_CATEGORIES: TransactionCategory[] = [
  'Salary',
  'Freelancing',
  'Business',
  'Investments',
  'Gifts',
  'Other',
];

const EXPENSE_CATEGORIES: TransactionCategory[] = [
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

export const TransactionForm: React.FC<TransactionFormProps> = ({
  onSubmit,
  initialValues,
  onCancel,
}) => {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<TransactionType>('expense');
  const [category, setCategory] = useState<TransactionCategory>('Food');
  const [date, setDate] = useState(() => {
    const today = new Date();
    return today.toISOString().substring(0, 10);
  });
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // When initialValues (for edit mode) are provided, pre-fill form
  useEffect(() => {
    if (initialValues) {
      setTitle(initialValues.title);
      setAmount(initialValues.amount.toString());
      setType(initialValues.type);
      setCategory(initialValues.category);
      setDate(initialValues.date);
      setNotes(initialValues.notes || '');
    } else {
      // Reset to defaults
      setTitle('');
      setAmount('');
      setType('expense');
      setCategory('Food');
      const today = new Date();
      setDate(today.toISOString().substring(0, 10));
      setNotes('');
    }
  }, [initialValues]);

  // Adjust default category when type toggles
  useEffect(() => {
    if (!initialValues) {
      setCategory(type === 'income' ? 'Salary' : 'Food');
    }
  }, [type, initialValues]);

  const validate = () => {
    const tempErrors: Record<string, string> = {};
    if (!title.trim()) tempErrors.title = 'Title is required';
    if (!amount) {
      tempErrors.amount = 'Amount is required';
    } else if (isNaN(Number(amount)) || Number(amount) <= 0) {
      tempErrors.amount = 'Amount must be a positive number';
    }
    if (!date) tempErrors.date = 'Date is required';
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    onSubmit({
      title: title.trim(),
      amount: Number(Number(amount).toFixed(2)),
      type,
      category,
      date,
      notes: notes.trim() || undefined,
    });
  };

  const activeCategories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Transaction Type Segment Controller */}
      <div className="flex bg-slate-50 border border-slate-100 p-1.5 rounded-2xl">
        <button
          type="button"
          onClick={() => setType('expense')}
          className={`flex-1 py-2.5 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
            type === 'expense'
              ? 'bg-white text-expense-red shadow-sm'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          Expense
        </button>
        <button
          type="button"
          onClick={() => setType('income')}
          className={`flex-1 py-2.5 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
            type === 'income'
              ? 'bg-white text-accent-emerald shadow-sm'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          Income
        </button>
      </div>

      {/* Title */}
      <div className="space-y-1.5">
        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
          Transaction Title
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Starbucks, Freelance Logo Design"
          className={`w-full bg-slate-50/50 border border-slate-200 rounded-2xl py-3 px-4 text-xs font-medium text-slate-700 placeholder-slate-400 focus:outline-none focus:border-slate-300 focus:bg-white transition-all ${
            errors.title ? 'border-red-300 focus:border-red-400' : ''
          }`}
        />
        {errors.title && <p className="text-[10px] text-expense-red font-medium">{errors.title}</p>}
      </div>

      {/* Amount and Date Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Amount */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Amount
          </label>
          <div className="relative">
            <input
              type="text"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className={`w-full bg-slate-50/50 border border-slate-200 rounded-2xl py-3 px-4 text-xs font-semibold text-slate-700 placeholder-slate-400 focus:outline-none focus:border-slate-300 focus:bg-white transition-all ${
                errors.amount ? 'border-red-300 focus:border-red-400' : ''
              }`}
            />
          </div>
          {errors.amount && <p className="text-[10px] text-expense-red font-medium">{errors.amount}</p>}
        </div>

        {/* Date */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Date
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className={`w-full bg-slate-50/50 border border-slate-200 rounded-2xl py-3 px-4 text-xs font-medium text-slate-700 focus:outline-none focus:border-slate-300 focus:bg-white transition-all ${
              errors.date ? 'border-red-300 focus:border-red-400' : ''
            }`}
          />
          {errors.date && <p className="text-[10px] text-expense-red font-medium">{errors.date}</p>}
        </div>
      </div>

      {/* Category Dropdown */}
      <div className="space-y-1.5">
        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
          Category
        </label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as TransactionCategory)}
          className="w-full bg-slate-50/50 border border-slate-200 rounded-2xl py-3 px-4 text-xs font-semibold text-slate-700 focus:outline-none focus:border-slate-300 focus:bg-white transition-all cursor-pointer"
        >
          {activeCategories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {/* Notes */}
      <div className="space-y-1.5">
        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
          Notes (Optional)
        </label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Add short description or receipt details..."
          rows={3}
          className="w-full bg-slate-50/50 border border-slate-200 rounded-2xl py-3 px-4 text-xs font-medium text-slate-700 placeholder-slate-400 focus:outline-none focus:border-slate-300 focus:bg-white transition-all resize-none"
        />
      </div>

      {/* Actions */}
      <div className="flex gap-3.5 pt-4 border-t border-slate-100">
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
          className="flex-1"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="primary"
          className="flex-1"
        >
          {initialValues ? 'Save Changes' : 'Add Transaction'}
        </Button>
      </div>
    </form>
  );
};
