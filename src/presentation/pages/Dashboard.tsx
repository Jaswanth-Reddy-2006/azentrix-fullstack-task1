import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  ArrowRight,
  Plus,
  Wallet,
  PiggyBank,
  Activity,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from 'recharts';
import { useAuthStore } from '../../application/store/authStore';
import { useTransactionStats, useTransactions, useCreateTransaction, useSeedTransactions } from '../../application/queries/useTransactionQueries';
import { usePreferencesStore } from '../../application/store/preferencesStore';
import { useToastStore } from '../../application/store/toastStore';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { transactionSchema, type TransactionInput } from '../../application/validation/transaction.validation';
import { formatCurrency } from '../../utils/export';

// Category colors map for pie charts
const CATEGORY_COLORS: Record<string, string> = {
  Salary: '#8B5CF6',
  Freelancing: '#A78BFA',
  Business: '#7C3AED',
  Investments: '#6D28D9',
  Gifts: '#EC4899',
  Food: '#F59E0B',
  Transportation: '#06B6D4',
  Shopping: '#F43F5E',
  Entertainment: '#10B981',
  Education: '#3B82F6',
  Health: '#14B8A6',
  Bills: '#EF4444',
  Travel: '#8B5CF6',
  Other: '#6B7280',
};

const getColor = (category: string, idx: number) => {
  const fallback = ['#8B5CF6', '#A78BFA', '#C4B5FD', '#7C3AED', '#6D28D9', '#DDD6FE', '#EDE9FE', '#F59E0B'];
  return CATEGORY_COLORS[category] || fallback[idx % fallback.length];
};

export const Dashboard: React.FC = () => {
  const { user } = useAuthStore();
  const { showToast } = useToastStore();
  const { categories, monthlyBudgetLimit, monthlySavingsGoal } = usePreferencesStore();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Fetch Stats for current user (default past 30 days)
  const { data: stats } = useTransactionStats();
  
  // Fetch latest 5 transactions
  const { data: txData } = useTransactions({ limit: 5, sortBy: 'latest' });
  const { data: allTxData } = useTransactions({ limit: 1000 });
  const createTxMutation = useCreateTransaction();
  const seedMutation = useSeedTransactions();

  // Quick Add Transaction form
  const {
    register,
    handleSubmit,
    reset,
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

  const onAddSubmit = async (data: any) => {
    try {
      await createTxMutation.mutateAsync(data);
      showToast('Transaction added successfully!', 'success');
      setIsAddModalOpen(false);
      reset();
    } catch (err: any) {
      showToast(err.message || 'Failed to add transaction', 'error');
    }
  };

  // Compute stats metrics
  const totalIncome = stats?.totalIncome || 0;
  const totalExpenses = stats?.totalExpenses || 0;
  const netBalance = totalIncome - totalExpenses;
  const savingsRate = totalIncome > 0 ? Math.round((netBalance / totalIncome) * 100) : 0;
  const budgetUsed = monthlyBudgetLimit > 0 ? Math.round((totalExpenses / monthlyBudgetLimit) * 100) : 0;

  // Business KPIs
  const allTransactions = allTxData?.transactions || [];
  const totalTaxDeductibles = allTransactions
    .filter((t) => t.type === 'expense' && t.isTaxDeductible)
    .reduce((sum, t) => sum + t.amount, 0);

  // Cash Runway: Reserves (netBalance) / average monthly spend (based on 5 months)
  const averageMonthlyExpenses = totalExpenses / 5 || 1200;
  const cashRunway = averageMonthlyExpenses > 0 ? Math.max(0, Number((netBalance / averageMonthlyExpenses).toFixed(1))) : 0;

  // Estimated Tax Reserve: 20% of net profits
  const estTaxReserves = netBalance > 0 ? netBalance * 0.2 : 0;

  // Operating Margin: (netBalance / totalIncome) * 100
  const operatingMargin = totalIncome > 0 ? Math.round((netBalance / totalIncome) * 100) : 0;

  // Pie chart data
  const pieData = stats?.categoryBreakdown
    ? stats.categoryBreakdown.map((item, idx) => ({
        name: item.category,
        value: item.amount,
        color: getColor(item.category, idx),
      }))
    : [];

  // Bar chart data from category breakdown
  const barData = stats?.categoryBreakdown
    ? stats.categoryBreakdown
        .filter(item => item.type === 'expense')
        .sort((a, b) => b.amount - a.amount)
        .slice(0, 6)
        .map((item, idx) => ({
          name: item.category,
          amount: item.amount,
          color: getColor(item.category, idx),
        }))
    : [];

  // Cash flow chart data
  const chartData = [
    { name: 'Jan', Income: 3400, Expenses: 2100 },
    { name: 'Feb', Income: 4200, Expenses: 2800 },
    { name: 'Mar', Income: totalIncome > 0 ? totalIncome * 0.7 : 4500, Expenses: totalExpenses > 0 ? totalExpenses * 0.75 : 3100 },
    { name: 'Apr', Income: totalIncome > 0 ? totalIncome * 0.85 : 3900, Expenses: totalExpenses > 0 ? totalExpenses * 0.9 : 2400 },
    { name: 'May', Income: totalIncome > 0 ? totalIncome * 0.95 : 4800, Expenses: totalExpenses > 0 ? totalExpenses * 0.88 : 3200 },
    { name: 'Jun', Income: totalIncome || 4100, Expenses: totalExpenses || 2700 },
  ];

  const recentTransactions = txData?.transactions || [];

  // Greeting based on time of day
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 18 ? 'Good Afternoon' : 'Good Evening';

  return (
    <div className="space-y-6 page-container">
      {/* 1. Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <p className="text-xs text-purple-500 font-semibold flex items-center gap-1.5 mb-1">
            <Sparkles className="w-3.5 h-3.5" /> {greeting}
          </p>
          <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">
            Welcome back, <span className="gradient-text">{user?.name?.split(' ')[0]}</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">Here's what's happening with your finances today.</p>
        </motion.div>
        <Button
          variant="primary"
          leftIcon={<Plus className="w-4 h-4" />}
          onClick={() => setIsAddModalOpen(true)}
          className="shadow-lg shadow-purple-500/15"
        >
          Add Transaction
        </Button>
      </div>

      {/* Dynamic Welcome/Quick Seed Banner if no transactions */}
      {recentTransactions.length === 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-6 rounded-3xl bg-gradient-to-r from-[#4B0082] via-purple-900 to-indigo-950 text-white flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xl relative overflow-hidden"
        >
          <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="space-y-2 relative z-10">
            <h3 className="text-lg font-black tracking-tight flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-300 animate-pulse" /> Welcome to BudgetFlow!
            </h3>
            <p className="text-xs text-purple-200/90 max-w-xl">
              It looks like you don't have any ledger transactions yet. To help you explore the advanced analytics, visual charts, and filters immediately, you can seed 15 realistic sample transactions in a single click.
            </p>
          </div>
          <Button
            type="button"
            onClick={async () => {
              try {
                await seedMutation.mutateAsync();
                showToast('Successfully seeded 15 premium sample transactions!', 'success');
              } catch (err: any) {
                showToast(err.message || 'Failed to seed sample data.', 'error');
              }
            }}
            isLoading={seedMutation.isPending}
            className="bg-white hover:bg-purple-50 text-purple-900 font-bold shrink-0 shadow-lg relative z-10 border-none cursor-pointer py-3.5 px-6 rounded-2xl text-xs"
          >
            Seed Sample Data
          </Button>
        </motion.div>
      )}

      {/* 2. Key Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Net Balance Card */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card variant="glass" padding="md" className="border-purple-100/40 shadow-md shimmer-border h-full">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Balance</span>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-100 to-violet-100 text-purple-600 flex items-center justify-center">
                <Wallet className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3">
              <h3 className={`text-2xl font-extrabold tracking-tight ${netBalance >= 0 ? 'text-slate-800' : 'text-rose-600'}`}>
                {formatCurrency(netBalance)}
              </h3>
              <p className="text-[10px] text-slate-400 mt-1.5 flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5 text-emerald-500" /> Net position this cycle
              </p>
            </div>
          </Card>
        </motion.div>

        {/* Total Income Card */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <Card variant="glass" padding="md" className="border-emerald-100/40 shadow-md h-full">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Income</span>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-50 to-green-100 text-emerald-600 flex items-center justify-center">
                <TrendingUp className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3">
              <h3 className="text-2xl font-extrabold text-slate-800 tracking-tight">
                {formatCurrency(totalIncome)}
              </h3>
              <p className="text-[10px] text-emerald-600 mt-1.5 font-semibold flex items-center gap-1">
                Active earnings this cycle
              </p>
            </div>
          </Card>
        </motion.div>

        {/* Total Expenses Card */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card variant="glass" padding="md" className="border-rose-100/40 shadow-md h-full">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Expenses</span>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-50 to-red-100 text-rose-600 flex items-center justify-center">
                <TrendingDown className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3">
              <h3 className="text-2xl font-extrabold text-slate-800 tracking-tight">
                {formatCurrency(totalExpenses)}
              </h3>
              <p className="text-[10px] text-rose-500 mt-1.5 font-semibold flex items-center gap-1">
                Expenditures tracked
              </p>
            </div>
          </Card>
        </motion.div>

        {/* Budget Progress Card */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
          <Card variant="glass" padding="md" className="border-violet-100/40 shadow-md h-full">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Budget Used</span>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-50 to-purple-100 text-violet-600 flex items-center justify-center">
                <PiggyBank className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3">
              <div className="flex items-baseline gap-1">
                <h3 className="text-2xl font-extrabold text-slate-800 tracking-tight">
                  {Math.min(budgetUsed, 100)}%
                </h3>
                <span className="text-[10px] text-slate-400 font-medium">
                  of {formatCurrency(monthlyBudgetLimit)}
                </span>
              </div>
              <div className="w-full bg-purple-100/50 h-2 rounded-full mt-2 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(budgetUsed, 100)}%` }}
                  transition={{ duration: 1, delay: 0.5, ease: 'easeOut' }}
                  className={`h-full rounded-full ${
                    budgetUsed > 90 ? 'bg-rose-500' : budgetUsed > 70 ? 'bg-amber-500' : 'bg-gradient-to-r from-purple-500 to-violet-500'
                  }`}
                />
              </div>
            </div>
          </Card>
        </motion.div>
      </div>

      {/* 2.5 Business Health KPIs Scorecard */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold text-purple-900 uppercase tracking-widest px-1">Business Health Matrix</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Cash Runway Card */}
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card variant="flat" padding="md" className="bg-white border border-purple-50 shadow-sm h-full">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Operational Runway</span>
              <h3 className="text-xl font-extrabold text-slate-800 tracking-tight mt-1.5 flex items-baseline gap-1">
                {cashRunway} <span className="text-[10px] text-slate-400 font-semibold">Months</span>
              </h3>
              <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2.5 overflow-hidden">
                <div 
                  className={`h-full rounded-full ${cashRunway >= 3 ? 'bg-emerald-500' : cashRunway >= 1.5 ? 'bg-amber-500' : 'bg-rose-500'}`} 
                  style={{ width: `${Math.min((cashRunway / 6) * 100, 100)}%` }} 
                />
              </div>
            </Card>
          </motion.div>

          {/* Estimated Tax Liability Card */}
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
            <Card variant="flat" padding="md" className="bg-white border border-purple-50 shadow-sm h-full">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Est. Tax Liability (20%)</span>
              <h3 className="text-xl font-extrabold text-slate-800 tracking-tight mt-1.5">
                {formatCurrency(estTaxReserves)}
              </h3>
              <p className="text-[9px] text-slate-400 mt-2 font-medium">Auto-estimated on net yield</p>
            </Card>
          </motion.div>

          {/* Operating Profit Margin Card */}
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <Card variant="flat" padding="md" className="bg-white border border-purple-50 shadow-sm h-full">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Operating Margin</span>
              <h3 className="text-xl font-extrabold text-slate-800 tracking-tight mt-1.5">
                {operatingMargin}%
              </h3>
              <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2.5 overflow-hidden">
                <div 
                  className={`h-full rounded-full ${operatingMargin >= 25 ? 'bg-emerald-500' : operatingMargin >= 10 ? 'bg-amber-500' : 'bg-rose-500'}`} 
                  style={{ width: `${Math.max(0, Math.min(operatingMargin, 100))}%` }} 
                />
              </div>
            </Card>
          </motion.div>

          {/* Tax Deductible Expenses Card */}
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
            <Card variant="flat" padding="md" className="bg-white border border-purple-50 shadow-sm h-full">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Tax Write-Offs (Deductible)</span>
              <h3 className="text-xl font-extrabold text-emerald-600 tracking-tight mt-1.5">
                {formatCurrency(totalTaxDeductibles)}
              </h3>
              <p className="text-[9px] text-emerald-600 mt-2 font-medium">Valid business deductions</p>
            </Card>
          </motion.div>
        </div>
      </div>

      {/* 3. Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Cash Flow Area Chart */}
        <Card variant="flat" className="lg:col-span-2 border-purple-100/30 shadow-sm" padding="lg">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <Activity className="w-4 h-4 text-purple-500" />
                Cash Flow Trend
              </h4>
              <p className="text-[10px] text-slate-400">Monthly income vs expenditures</p>
            </div>
          </div>
          <div className="h-72 w-full text-xs font-semibold">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 5, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0.01}/>
                  </linearGradient>
                  <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F43F5E" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#F43F5E" stopOpacity={0.01}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F3E8FF" />
                <XAxis dataKey="name" stroke="#A78BFA" tick={{ fill: '#6B7280', fontSize: 11 }} />
                <YAxis stroke="#A78BFA" tick={{ fill: '#6B7280', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    background: 'rgba(255,255,255,0.95)',
                    border: '1px solid #E9D5FF',
                    borderRadius: '12px',
                    fontSize: '11px',
                    fontWeight: 600,
                    boxShadow: '0 4px 16px rgba(139,92,246,0.1)',
                  }}
                />
                <Area type="monotone" dataKey="Income" stroke="#8B5CF6" strokeWidth={2.5} fillOpacity={1} fill="url(#incomeGrad)" />
                <Area type="monotone" dataKey="Expenses" stroke="#F43F5E" strokeWidth={2} fillOpacity={1} fill="url(#expenseGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Category Pie Chart */}
        <Card variant="flat" className="border-purple-100/30 shadow-sm" padding="lg">
          <div>
            <h4 className="text-sm font-bold text-slate-800">Spending Breakdown</h4>
            <p className="text-[10px] text-slate-400 mb-4">Current cycle by category</p>
          </div>
          <div className="h-52 w-full flex items-center justify-center">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={72}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((entry, idx) => (
                      <Cell key={`cell-${idx}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => formatCurrency(Number(value))}
                    contentStyle={{
                      background: 'rgba(255,255,255,0.95)',
                      border: '1px solid #E9D5FF',
                      borderRadius: '10px',
                      fontSize: '11px',
                      fontWeight: 600,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center text-slate-400 py-10 flex flex-col items-center gap-2">
                <AlertCircle className="w-8 h-8 text-purple-200" />
                <span className="text-xs">No expense data yet</span>
              </div>
            )}
          </div>
          {pieData.length > 0 && (
            <div className="mt-2 grid grid-cols-2 gap-1.5 text-[10px] font-semibold text-slate-500 max-h-24 overflow-y-auto">
              {pieData.map((entry) => (
                <div key={entry.name} className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: entry.color }} />
                  <span className="truncate">{entry.name}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* 4. Spending by Category Bar + Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Transactions */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-slate-800">Recent Transactions</h4>
            <button
              onClick={() => window.location.pathname = '/transactions'}
              className="text-[11px] font-semibold text-purple-600 hover:underline flex items-center gap-1 cursor-pointer"
            >
              View all <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <Card variant="flat" className="border-purple-100/30 shadow-sm overflow-hidden" padding="none">
            {recentTransactions.length > 0 ? (
              <div className="divide-y divide-purple-50">
                {recentTransactions.map((tx, idx) => (
                  <motion.div
                    key={tx.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="flex items-center gap-4 p-4 hover:bg-purple-50/30 transition-colors"
                  >
                    {/* Icon */}
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      tx.type === 'income'
                        ? 'bg-emerald-50 text-emerald-600'
                        : 'bg-rose-50 text-rose-500'
                    }`}>
                      {tx.type === 'income' ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                    </div>
                    {/* Details */}
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-slate-800 truncate">{tx.title}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5 flex flex-wrap items-center gap-1.5">
                        <span className="bg-purple-50 px-1.5 py-0.5 rounded-md text-purple-600 font-medium">{tx.category}</span>
                        <span className="text-[9px] text-slate-400 font-semibold">{tx.date}</span>
                        {tx.isTaxDeductible && (
                          <span className="bg-emerald-50 text-emerald-600 border border-emerald-100/50 px-1.5 py-0.5 rounded-md text-[9px] font-bold">
                            Tax Deductible
                          </span>
                        )}
                      </p>
                    </div>
                    {/* Amount */}
                    <p className={`text-sm font-extrabold ${tx.type === 'income' ? 'text-emerald-600' : 'text-slate-800'}`}>
                      {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                    </p>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 px-6 flex flex-col items-center gap-3">
                <div className="w-14 h-14 rounded-2xl bg-purple-50 border border-purple-100 text-purple-300 flex items-center justify-center">
                  <DollarSign className="w-6 h-6" />
                </div>
                <div>
                  <h5 className="text-xs font-bold text-slate-700">No records found</h5>
                  <p className="text-[10px] text-slate-400 mt-1">Start tracking by adding your first transaction.</p>
                </div>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setIsAddModalOpen(true)}
                  className="mt-2"
                >
                  Add First Transaction
                </Button>
              </div>
            )}
          </Card>
        </div>

        {/* Top Spending Categories */}
        <Card variant="flat" className="border-purple-100/30 shadow-sm" padding="lg">
          <div className="mb-4">
            <h4 className="text-sm font-bold text-slate-800">Top Spending</h4>
            <p className="text-[10px] text-slate-400">Highest expense categories</p>
          </div>
          {barData.length > 0 ? (
            <>
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barData} layout="vertical" margin={{ top: 0, right: 5, left: 0, bottom: 0 }}>
                    <XAxis type="number" hide />
                    <YAxis type="category" dataKey="name" width={80} tick={{ fill: '#6B7280', fontSize: 10, fontWeight: 600 }} />
                    <Tooltip
                      formatter={(value) => formatCurrency(Number(value))}
                      contentStyle={{
                        background: 'rgba(255,255,255,0.95)',
                        border: '1px solid #E9D5FF',
                        borderRadius: '10px',
                        fontSize: '11px',
                        fontWeight: 600,
                      }}
                    />
                    <Bar dataKey="amount" radius={[0, 6, 6, 0]} barSize={14}>
                      {barData.map((entry, idx) => (
                        <Cell key={`bar-${idx}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              {/* Savings indicator */}
              <div className="mt-4 p-3 rounded-xl bg-gradient-to-r from-purple-50 to-violet-50 border border-purple-100/50">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500 font-medium">Savings Rate</span>
                  <span className={`font-extrabold ${savingsRate >= monthlySavingsGoal ? 'text-emerald-600' : 'text-amber-600'}`}>
                    {savingsRate}%
                    <span className="text-[10px] text-slate-400 ml-1 font-medium">/ {monthlySavingsGoal}% target</span>
                  </span>
                </div>
                <div className="w-full bg-purple-100/50 h-1.5 rounded-full mt-2 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(100, (savingsRate / Math.max(1, monthlySavingsGoal)) * 100)}%` }}
                    transition={{ duration: 1, delay: 0.8, ease: 'easeOut' }}
                    className={`h-full rounded-full ${savingsRate >= monthlySavingsGoal ? 'bg-emerald-500' : 'bg-gradient-to-r from-purple-500 to-violet-500'}`}
                  />
                </div>
              </div>
            </>
          ) : (
            <div className="text-center text-slate-400 py-10 flex flex-col items-center gap-2">
              <AlertCircle className="w-8 h-8 text-purple-200" />
              <span className="text-xs">No expense data yet</span>
            </div>
          )}
        </Card>
      </div>

      {/* Add Transaction Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setIsAddModalOpen(false)} />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="bg-white rounded-2xl p-6 shadow-2xl border border-purple-100 max-w-md w-full relative z-10 space-y-5"
          >
            <div>
              <h3 className="text-base font-bold text-slate-800">Add Transaction</h3>
              <p className="text-[10px] text-slate-400 mt-1">Record a new entry in your financial ledger.</p>
            </div>

            <form onSubmit={handleSubmit(onAddSubmit)} className="space-y-4">
              <Input
                label="Transaction Name"
                placeholder="Groceries, Client Salary..."
                {...register('title', { required: 'Name is required' })}
              />

              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Amount"
                  type="number"
                  step="0.01"
                  {...register('amount', { valueAsNumber: true, required: 'Amount is required' })}
                />
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Type</label>
                  <select
                    className="w-full border border-purple-200/50 rounded-xl p-3 text-xs font-semibold focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400/20 bg-purple-50/20"
                    {...register('type')}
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
                    className="w-full border border-purple-200/50 rounded-xl p-3 text-xs font-semibold focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400/20 bg-purple-50/20"
                    {...register('category')}
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <Input
                  label="Date"
                  type="date"
                  {...register('date', { required: 'Date is required' })}
                />
              </div>

              <Input
                label="Notes (Optional)"
                placeholder="Add specifications..."
                {...register('notes')}
              />

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="isTaxDeductibleQuick"
                  className="rounded border-purple-200 text-purple-600 focus:ring-purple-500 w-4 h-4 cursor-pointer"
                  {...register('isTaxDeductible')}
                />
                <label htmlFor="isTaxDeductibleQuick" className="text-[11px] font-semibold text-slate-600 cursor-pointer">
                  This transaction is Tax Deductible (Business Expense)
                </label>
              </div>

              <div className="flex gap-3 justify-end pt-3">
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
    </div>
  );
};

export default Dashboard;
