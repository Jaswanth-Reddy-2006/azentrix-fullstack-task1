import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Calendar,
  PieChart as PieIcon,
  BarChart3,
  Percent,
  Activity,
  Layers,
  Zap,
  Sparkles,
  RefreshCw,
  Info,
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
  LineChart,
  Line,
  Legend,
} from 'recharts';
import {
  useTransactionStats,
  useTransactions,
  useSeedTransactions,
} from '../../application/queries/useTransactionQueries';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { useToastStore } from '../../application/store/toastStore';
import { formatCurrency } from '../../utils/export';

type TabType = 'overview' | 'tracking' | 'distribution' | 'performance';

export const Analytics: React.FC = () => {
  const { showToast } = useToastStore();
  const seedMutation = useSeedTransactions();

  const todayStr = new Date().toISOString().split('T')[0];
  const past30Str = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  // Date filters
  const [startDate, setStartDate] = useState(past30Str);
  const [endDate, setEndDate] = useState(todayStr);
  const [activeTab, setActiveTab] = useState<TabType>('overview');

  // Fetch stats and all transactions within the range
  const { data: stats, isLoading: isStatsLoading } = useTransactionStats(startDate, endDate);
  const { data: txData, isLoading: isTxLoading } = useTransactions({ limit: 1000, startDate, endDate });

  const transactions = txData?.transactions || [];
  const totalIncome = stats?.totalIncome || 0;
  const totalExpenses = stats?.totalExpenses || 0;
  const netBalance = totalIncome - totalExpenses;
  const savingsRate = totalIncome > 0 ? Math.round((netBalance / totalIncome) * 100) : 0;

  // Chart Color System (Harmonious Purples, Indigos & Accent Emerald/Rose)
  const CHART_COLORS = [
    '#4B0082', // Deep Indigo (Primary)
    '#8B5CF6', // Purple
    '#A78BFA', // Light Purple
    '#EC4899', // Pink
    '#10B981', // Emerald Earning Accent
    '#EF4444', // Rose Expense Accent
    '#F59E0B', // Amber
    '#06B6D4', // Cyan
  ];

  const handleSeedData = async () => {
    try {
      const result = await seedMutation.mutateAsync();
      showToast(`Successfully loaded ${result.count} sample transactions!`, 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to seed sample data.', 'error');
    }
  };

  // Group transactions by Date dynamically (Tracks data points by exact date)
  const dateGroupedData = useMemo(() => {
    const groups: Record<string, { date: string; Inflow: number; Outflow: number; Net: number }> = {};
    
    // Fill in missing dates to build a complete continuous timeline
    const start = new Date(startDate);
    const end = new Date(endDate);
    const dayCount = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    
    // Limit to prevent layout issues if range is massive (e.g. over 180 days)
    if (dayCount > 0 && dayCount <= 180) {
      for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        const dateStr = d.toISOString().split('T')[0];
        groups[dateStr] = { date: dateStr, Inflow: 0, Outflow: 0, Net: 0 };
      }
    }

    transactions.forEach((tx) => {
      const dateStr = tx.date;
      if (!groups[dateStr]) {
        groups[dateStr] = { date: dateStr, Inflow: 0, Outflow: 0, Net: 0 };
      }
      if (tx.type === 'income') {
        groups[dateStr].Inflow += tx.amount;
      } else {
        groups[dateStr].Outflow += tx.amount;
      }
      groups[dateStr].Net = groups[dateStr].Inflow - groups[dateStr].Outflow;
    });

    return Object.values(groups).sort((a, b) => a.date.localeCompare(b.date));
  }, [transactions, startDate, endDate]);

  // Compute detailed spending performance metrics
  const performanceMetrics = useMemo(() => {
    const expenses = transactions.filter((t) => t.type === 'expense');
    const incomes = transactions.filter((t) => t.type === 'income');
    
    const largestExpense = expenses.length > 0 ? Math.max(...expenses.map((e) => e.amount)) : 0;
    const largestExpenseItem = expenses.find((e) => e.amount === largestExpense)?.title || 'N/A';

    const avgExpense = expenses.length > 0 ? totalExpenses / expenses.length : 0;
    const avgIncome = incomes.length > 0 ? totalIncome / incomes.length : 0;

    const dailyBurnRate = dateGroupedData.length > 0 ? totalExpenses / dateGroupedData.length : 0;

    return {
      largestExpense,
      largestExpenseItem,
      avgExpense,
      avgIncome,
      dailyBurnRate,
      expensesCount: expenses.length,
      incomesCount: incomes.length,
    };
  }, [transactions, totalExpenses, totalIncome, dateGroupedData]);

  // Spending Category Breakdown
  const expenseBreakdown = useMemo(() => {
    if (!stats?.categoryBreakdown) return [];
    return stats.categoryBreakdown
      .filter((item) => item.type === 'expense')
      .map((item, idx) => ({
        name: item.category,
        value: item.amount,
        color: CHART_COLORS[idx % CHART_COLORS.length],
      }));
  }, [stats]);

  // Category Comparison Bar Chart
  const categoryBarData = useMemo(() => {
    if (!stats?.categoryBreakdown) return [];
    return stats.categoryBreakdown
      .sort((a, b) => b.amount - a.amount)
      .map((item) => ({
        name: item.category,
        Amount: item.amount,
        type: item.type === 'income' ? 'Earning' : 'Spending',
        color: item.type === 'income' ? '#10B981' : '#8B5CF6',
      }));
  }, [stats]);

  // General cash-flow trend chart
  const cycleData = useMemo(() => {
    if (dateGroupedData.length === 0) return [];
    // Slice into maximum 6 segments for smooth visual velocity display
    const segments = 6;
    const chunkSize = Math.max(1, Math.floor(dateGroupedData.length / segments));
    const result = [];
    
    for (let i = 0; i < segments; i++) {
      const chunk = dateGroupedData.slice(i * chunkSize, (i + 1) * chunkSize);
      if (chunk.length === 0) break;
      const inflow = chunk.reduce((sum, d) => sum + d.Inflow, 0);
      const outflow = chunk.reduce((sum, d) => sum + d.Outflow, 0);
      result.push({
        name: `Interval ${i + 1}`,
        Income: inflow,
        Expenses: outflow,
      });
    }
    return result;
  }, [dateGroupedData]);

  const isLoading = isStatsLoading || isTxLoading;

  return (
    <div className="space-y-6 page-container">
      {/* 1. Page Header & Date Range Selection */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold text-purple-600 uppercase tracking-widest flex items-center gap-1.5 mb-1">
            <Sparkles className="w-3.5 h-3.5 animate-pulse" /> Advanced Financial Analysis
          </p>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-purple-700" /> Cash Flow Intelligence
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Track transaction velocities, daily date-by-date flow, and advanced financial metrics.
          </p>
        </div>

        {/* Date Filter Panel */}
        <div className="flex flex-wrap items-center gap-3">
          <Card variant="flat" padding="sm" className="bg-white border-purple-100/50 flex items-center gap-2 shadow-sm">
            <Calendar className="w-3.5 h-3.5 text-purple-500" />
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="bg-transparent text-xs font-bold text-slate-600 focus:outline-none border-none cursor-pointer"
            />
            <span className="text-slate-300 text-xs px-1">to</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="bg-transparent text-xs font-bold text-slate-600 focus:outline-none border-none cursor-pointer"
            />
          </Card>
        </div>
      </div>

      {isLoading ? (
        <div className="py-32 text-center text-xs font-bold text-slate-400 flex flex-col items-center gap-3">
          <div className="w-9 h-9 rounded-full border-2 border-purple-100 border-t-purple-600 animate-spin" />
          Performing advanced database aggregates...
        </div>
      ) : transactions.length === 0 ? (
        /* Empty State */
        <Card variant="glass" className="py-16 text-center border-purple-100/30 max-w-xl mx-auto space-y-5 shadow-xl">
          <div className="w-16 h-16 bg-gradient-to-br from-purple-100 to-violet-100 text-purple-600 rounded-2xl flex items-center justify-center mx-auto shadow-md">
            <Layers className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h3 className="text-lg font-bold text-slate-800">No Transaction History Detected</h3>
            <p className="text-xs text-slate-400 px-6 max-w-md mx-auto">
              We need ledger records in this date range to construct advanced analytics. Seed sample dummy data with a single click below to explore the dashboard.
            </p>
          </div>
          <Button
            variant="primary"
            leftIcon={<RefreshCw className="w-4 h-4" />}
            onClick={handleSeedData}
            isLoading={seedMutation.isPending}
            className="shadow-lg shadow-purple-500/20"
          >
            Seed 15 Sample Transactions
          </Button>
        </Card>
      ) : (
        <>
          {/* 2. Advanced Performance Summary Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card variant="glass" padding="md" className="border-purple-100/40 shadow-sm shimmer-border">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Accumulated Net Flow</span>
              <h3 className={`text-2xl font-black tracking-tight mt-2 flex items-center gap-2 ${netBalance >= 0 ? 'text-slate-800' : 'text-rose-600'}`}>
                <DollarSign className="w-5 h-5 text-purple-600 shrink-0" />
                {formatCurrency(netBalance)}
              </h3>
              <p className="text-[10px] text-slate-400 mt-2 flex items-center gap-1">
                {netBalance >= 0 ? (
                  <span className="text-emerald-500 font-bold">Positive</span>
                ) : (
                  <span className="text-rose-500 font-bold">Negative</span>
                )}{' '}
                yield on cash ledger
              </p>
            </Card>

            <Card variant="glass" padding="md" className="border-emerald-100/40 shadow-sm">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Earning Velocity</span>
              <h3 className="text-2xl font-black text-slate-800 tracking-tight mt-2 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-emerald-500 shrink-0" />
                {formatCurrency(totalIncome)}
              </h3>
              <p className="text-[10px] text-slate-400 mt-2">
                From <span className="font-bold text-slate-600">{performanceMetrics.incomesCount}</span> distinct inflows
              </p>
            </Card>

            <Card variant="glass" padding="md" className="border-rose-100/40 shadow-sm">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Burn Outflow Volume</span>
              <h3 className="text-2xl font-black text-slate-800 tracking-tight mt-2 flex items-center gap-2">
                <TrendingDown className="w-5 h-5 text-rose-500 shrink-0" />
                {formatCurrency(totalExpenses)}
              </h3>
              <p className="text-[10px] text-slate-400 mt-2">
                From <span className="font-bold text-slate-600">{performanceMetrics.expensesCount}</span> distinct transactions
              </p>
            </Card>

            <Card variant="glass" padding="md" className="border-indigo-100/40 shadow-sm">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Savings Coefficient</span>
              <h3 className="text-2xl font-black text-slate-800 tracking-tight mt-2 flex items-center gap-2">
                <Percent className="w-5 h-5 text-indigo-500 shrink-0" />
                {savingsRate}%
              </h3>
              <p className="text-[10px] text-slate-400 mt-2">
                Of total income retained in reserves
              </p>
            </Card>
          </div>

          {/* 3. Advanced Analysis Navigation Tabs */}
          <div className="flex border-b border-purple-100/50 gap-2 overflow-x-auto pb-px">
            {(
              [
                { id: 'overview', name: 'Overview Analytics', icon: <Layers className="w-4 h-4" /> },
                { id: 'tracking', name: 'Date-by-Date Tracking', icon: <Activity className="w-4 h-4" /> },
                { id: 'distribution', name: 'Spending Distribution', icon: <PieIcon className="w-4 h-4" /> },
                { id: 'performance', name: 'Advanced Metrics Matrix', icon: <Zap className="w-4 h-4" /> },
              ] as const
            ).map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-3 border-b-2 text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'border-purple-600 text-purple-700'
                      : 'border-transparent text-slate-400 hover:text-slate-600 hover:border-slate-200'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.name}</span>
                </button>
              );
            })}
          </div>

          {/* 4. Tab Views Container */}
          <div className="min-h-[400px]">
            <AnimatePresence mode="wait">
              {/* Tab 1: Overview */}
              {activeTab === 'overview' && (
                <motion.div
                  key="overview"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                  className="grid grid-cols-1 lg:grid-cols-3 gap-6"
                >
                  {/* General Trend Chart */}
                  <Card variant="flat" padding="lg" className="lg:col-span-2 border-slate-100 shadow-sm">
                    <div className="mb-6">
                      <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                        <Activity className="w-4 h-4 text-purple-600" />
                        Inflow vs Outflow Velocity
                      </h4>
                      <p className="text-[10px] text-slate-400">Interval velocity distribution across the selected calendar range</p>
                    </div>
                    <div className="h-72 w-full text-xs font-semibold">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={cycleData} margin={{ top: 10, right: 5, left: -20, bottom: 0 }}>
                          <defs>
                            <linearGradient id="pgInflow" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#10B981" stopOpacity={0.15} />
                              <stop offset="95%" stopColor="#10B981" stopOpacity={0.01} />
                            </linearGradient>
                            <linearGradient id="pgOutflow" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.15} />
                              <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0.01} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#F8FAFC" />
                          <XAxis dataKey="name" stroke="#94A3B8" />
                          <YAxis stroke="#94A3B8" />
                          <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                          <Legend wrapperStyle={{ fontSize: 10, marginTop: 10 }} />
                          <Area
                            type="monotone"
                            dataKey="Income"
                            stroke="#10B981"
                            strokeWidth={2.5}
                            fillOpacity={1}
                            fill="url(#pgInflow)"
                          />
                          <Area
                            type="monotone"
                            dataKey="Expenses"
                            stroke="#8B5CF6"
                            strokeWidth={2.5}
                            fillOpacity={1}
                            fill="url(#pgOutflow)"
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </Card>

                  {/* Summary donut */}
                  <Card variant="flat" padding="lg" className="border-slate-100 shadow-sm flex flex-col justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                        <PieIcon className="w-4 h-4 text-purple-600" />
                        Categorical Spread
                      </h4>
                      <p className="text-[10px] text-slate-400">Overall ratio allocation for outgoing transactions</p>
                    </div>
                    <div className="h-52 w-full flex items-center justify-center">
                      {expenseBreakdown.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={expenseBreakdown}
                              cx="50%"
                              cy="50%"
                              innerRadius={60}
                              outerRadius={80}
                              paddingAngle={4}
                              dataKey="value"
                            >
                              {expenseBreakdown.map((entry, idx) => (
                                <Cell key={`cell-${idx}`} fill={entry.color} />
                              ))}
                            </Pie>
                            <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                          </PieChart>
                        </ResponsiveContainer>
                      ) : (
                        <div className="text-center text-slate-400 py-12 text-xs">No outflow transactions recorded.</div>
                      )}
                    </div>
                    {expenseBreakdown.length > 0 && (
                      <div className="grid grid-cols-2 gap-1.5 text-[9px] font-bold text-slate-500 overflow-y-auto max-h-24 border-t border-slate-50 pt-3">
                        {expenseBreakdown.map((entry) => (
                          <div key={entry.name} className="flex items-center gap-1.5">
                            <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: entry.color }} />
                            <span className="truncate">{entry.name}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </Card>
                </motion.div>
              )}

              {/* Tab 2: Date-by-Date Tracking */}
              {activeTab === 'tracking' && (
                <motion.div
                  key="tracking"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-6"
                >
                  <Card variant="flat" padding="lg" className="border-slate-100 shadow-sm">
                    <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                          <Activity className="w-4 h-4 text-purple-600" />
                          Daily Timeline Track
                        </h4>
                        <p className="text-[10px] text-slate-400">Day-by-day cash inflow vs outflow logging</p>
                      </div>
                      <div className="flex items-center gap-4 text-[10px] font-semibold text-slate-400">
                        <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-emerald-500 rounded" /> Daily Inflow</span>
                        <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-purple-600 rounded" /> Daily Outflow</span>
                        <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-cyan-500 rounded" /> Cumulative Net</span>
                      </div>
                    </div>

                    <div className="h-80 w-full text-xs font-semibold">
                      <ResponsiveContainer width="100%" height="100%">
                        <ComposedChartData data={dateGroupedData} />
                      </ResponsiveContainer>
                    </div>
                  </Card>

                  {/* Daily Date Tracking List */}
                  <Card variant="flat" padding="lg" className="border-slate-100 shadow-sm">
                    <h4 className="text-sm font-bold text-slate-800 mb-4">Date-wise Transaction Summaries</h4>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-purple-50 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                            <th className="py-2.5 pb-3">Calendar Date</th>
                            <th className="py-2.5 pb-3">Daily Inflow</th>
                            <th className="py-2.5 pb-3">Daily Outflow</th>
                            <th className="py-2.5 pb-3">Daily Balance Yield</th>
                            <th className="py-2.5 pb-3 text-right">Status Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-purple-50/55 text-xs text-slate-600 font-semibold">
                          {dateGroupedData
                            .filter((d) => d.Inflow > 0 || d.Outflow > 0)
                            .slice(-10) // Show last 10 active dates
                            .reverse()
                            .map((day) => (
                              <tr key={day.date} className="hover:bg-purple-50/20">
                                <td className="py-3 text-slate-800 font-bold">{day.date}</td>
                                <td className="py-3 text-emerald-600">+{formatCurrency(day.Inflow)}</td>
                                <td className="py-3 text-rose-500">-{formatCurrency(day.Outflow)}</td>
                                <td className={`py-3 font-extrabold ${day.Net >= 0 ? 'text-slate-800' : 'text-rose-600'}`}>
                                  {formatCurrency(day.Net)}
                                </td>
                                <td className="py-3 text-right">
                                  {day.Net > 0 ? (
                                    <span className="px-2 py-0.5 rounded-full bg-emerald-100/50 text-emerald-700 text-[9px] font-bold">SURPLUS</span>
                                  ) : day.Net < 0 ? (
                                    <span className="px-2 py-0.5 rounded-full bg-rose-100/50 text-rose-700 text-[9px] font-bold">DEFICIT</span>
                                  ) : (
                                    <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 text-[9px] font-bold">FLAT</span>
                                  )}
                                </td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  </Card>
                </motion.div>
              )}

              {/* Tab 3: Distribution */}
              {activeTab === 'distribution' && (
                <motion.div
                  key="distribution"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                  className="grid grid-cols-1 lg:grid-cols-3 gap-6"
                >
                  <Card variant="flat" padding="lg" className="lg:col-span-2 border-slate-100 shadow-sm">
                    <div className="mb-6">
                      <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                        <Layers className="w-4 h-4 text-purple-600" />
                        Categorical Volume Comparison
                      </h4>
                      <p className="text-[10px] text-slate-400">Total ledger volume comparing income and expense categories</p>
                    </div>
                    <div className="h-72 w-full text-xs font-semibold">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={categoryBarData} margin={{ top: 10, right: 5, left: -25, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#F8FAFC" />
                          <XAxis dataKey="name" stroke="#94A3B8" />
                          <YAxis stroke="#94A3B8" />
                          <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                          <Bar dataKey="Amount" radius={[6, 6, 0, 0]}>
                            {categoryBarData.map((entry, idx) => (
                              <Cell key={`cell-${idx}`} fill={entry.color} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </Card>

                  {/* detailed category list with progress bars */}
                  <Card variant="flat" padding="lg" className="border-slate-100 shadow-sm">
                    <h4 className="text-sm font-bold text-slate-800 mb-6">Categorical Distribution Weight</h4>
                    <div className="space-y-4 overflow-y-auto max-h-72 pr-1">
                      {categoryBarData.map((item) => {
                        const baseTotal = item.type === 'Earning' ? totalIncome : totalExpenses;
                        const weight = baseTotal > 0 ? Math.round((item.Amount / baseTotal) * 100) : 0;
                        return (
                          <div key={item.name} className="space-y-1.5">
                            <div className="flex justify-between items-center text-xs font-bold text-slate-700">
                              <span className="truncate">{item.name}</span>
                              <span>{weight}%</span>
                            </div>
                            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                              <div
                                className="h-full rounded-full"
                                style={{
                                  width: `${weight}%`,
                                  backgroundColor: item.color,
                                }}
                              />
                            </div>
                            <div className="flex justify-between text-[9px] text-slate-400 font-semibold">
                              <span>{item.type}</span>
                              <span>{formatCurrency(item.Amount)}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </Card>
                </motion.div>
              )}

              {/* Tab 4: Performance Matrix */}
              {activeTab === 'performance' && (
                <motion.div
                  key="performance"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                  className="grid grid-cols-1 md:grid-cols-2 gap-6"
                >
                  <Card variant="flat" padding="lg" className="border-slate-100 shadow-sm space-y-6">
                    <h4 className="text-sm font-bold text-slate-800 border-b border-purple-50 pb-3">Advanced Metrics Breakdown</h4>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Avg Transaction Size</span>
                        <p className="text-lg font-black text-slate-800 mt-1">{formatCurrency(performanceMetrics.avgExpense)}</p>
                        <span className="text-[9px] text-slate-400 block mt-0.5">Average spent per entry</span>
                      </div>

                      <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Daily Burn Velocity</span>
                        <p className="text-lg font-black text-slate-800 mt-1">{formatCurrency(performanceMetrics.dailyBurnRate)}</p>
                        <span className="text-[9px] text-slate-400 block mt-0.5">Avg outflows per day</span>
                      </div>

                      <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Avg Earning Size</span>
                        <p className="text-lg font-black text-slate-800 mt-1">{formatCurrency(performanceMetrics.avgIncome)}</p>
                        <span className="text-[9px] text-slate-400 block mt-0.5">Average income deposit</span>
                      </div>

                      <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Earning-to-Burn Ratio</span>
                        <p className="text-lg font-black text-slate-800 mt-1">
                          {totalExpenses > 0 ? (totalIncome / totalExpenses).toFixed(2) : 'Infinity'}x
                        </p>
                        <span className="text-[9px] text-slate-400 block mt-0.5">Inflow relative to outflow</span>
                      </div>
                    </div>

                    <div className="flex gap-2 p-3 bg-purple-50/50 rounded-2xl border border-purple-100/30 text-[10px] font-semibold text-purple-700 items-start">
                      <Info className="w-4 h-4 shrink-0 text-purple-600 mt-0.5" />
                      <div>
                        <p className="font-bold">Earning-to-Burn Ratio analysis:</p>
                        <p className="text-purple-600/80 mt-0.5">
                          {totalIncome > totalExpenses
                            ? 'Your current yield is positive. You are adding to reserves.'
                            : 'Your outflow exceeds earnings. Review categories to optimize cash flow.'}
                        </p>
                      </div>
                    </div>
                  </Card>

                  <Card variant="flat" padding="lg" className="border-slate-100 shadow-sm space-y-6">
                    <h4 className="text-sm font-bold text-slate-800 border-b border-purple-50 pb-3">Outflow Peak Records</h4>
                    
                    <div className="space-y-4">
                      <div className="flex justify-between items-center text-xs font-semibold border-b border-slate-50 pb-2">
                        <div>
                          <p className="text-slate-800 font-bold">Largest Single Expense Record</p>
                          <p className="text-[10px] text-slate-400 mt-0.5">Target: "{performanceMetrics.largestExpenseItem}"</p>
                        </div>
                        <p className="text-rose-500 font-black text-sm">{formatCurrency(performanceMetrics.largestExpense)}</p>
                      </div>

                      <div className="flex justify-between items-center text-xs font-semibold border-b border-slate-50 pb-2">
                        <div>
                          <p className="text-slate-800 font-bold">Peak Spending Category</p>
                          <p className="text-[10px] text-slate-400 mt-0.5">Total outflows in highest sector</p>
                        </div>
                        <p className="text-slate-800 font-black">
                          {expenseBreakdown.length > 0
                            ? `${expenseBreakdown[0].name} (${formatCurrency(expenseBreakdown[0].value)})`
                            : 'N/A'}
                        </p>
                      </div>

                      <div className="flex justify-between items-center text-xs font-semibold border-b border-slate-50 pb-2">
                        <div>
                          <p className="text-slate-800 font-bold">Earning Yield Stability</p>
                          <p className="text-[10px] text-slate-400 mt-0.5">Stability based on income records count</p>
                        </div>
                        <p className="text-emerald-600 font-extrabold">
                          {performanceMetrics.incomesCount >= 3 ? 'Stable Flow' : 'Irregular Inflows'}
                        </p>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </>
      )}
    </div>
  );
};

// Composed Chart wrapper to track Daily Date tracking correctly in TSX resolution
const ComposedChartData: React.FC<{ data: any[] }> = ({ data }) => {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 10, right: 5, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
        <XAxis dataKey="date" stroke="#94A3B8" tickFormatter={(v) => v.slice(5)} />
        <YAxis stroke="#94A3B8" />
        <Tooltip formatter={(value) => formatCurrency(Number(value))} />
        <Legend wrapperStyle={{ fontSize: 10, marginTop: 10 }} />
        <Line type="monotone" dataKey="Inflow" stroke="#10B981" strokeWidth={2} dot={false} />
        <Line type="monotone" dataKey="Outflow" stroke="#EF4444" strokeWidth={2} dot={false} />
        <Line type="monotone" dataKey="Net" stroke="#06B6D4" strokeWidth={2} strokeDasharray="4 4" dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
};

export default Analytics;
