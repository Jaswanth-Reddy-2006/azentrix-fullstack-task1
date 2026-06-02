import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from 'recharts';
import { Card } from '../components/Card';
import { EmptyState } from '../components/EmptyState';
import { useBudget } from '../context/BudgetContext';
import { useBudgetCalculations } from '../hooks/useBudgetCalculations';

interface AnalyticsProps {
  selectedMonth: string;
  onAddTransactionClick: () => void;
}

const CATEGORY_COLORS: Record<string, string> = {
  Salary: '#10B981',      // emerald
  Freelancing: '#06B6D4', // cyan
  Business: '#4F46E5',    // indigo
  Investments: '#2563EB', // blue
  Gifts: '#8B5CF6',       // purple
  Food: '#F59E0B',        // amber
  Transportation: '#0EA5E9', // sky
  Shopping: '#EC4899',    // pink
  Entertainment: '#8B5CF6', // violet
  Education: '#14B8A6',   // teal
  Health: '#F43F5E',      // rose
  Bills: '#F97316',       // orange
  Travel: '#D946EF',      // fuchsia
  Other: '#64748B',       // slate
};

export const Analytics: React.FC<AnalyticsProps> = ({
  selectedMonth,
  onAddTransactionClick,
}) => {
  const { preferences, loading } = useBudget();
  const calcs = useBudgetCalculations(selectedMonth);

  const {
    expenseBreakdown,
    monthlyHistory,
    totalIncome,
    totalExpenses,
    netBalance,
  } = calcs;

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 page-container">
        <div className="w-10 h-10 border-4 border-primary-blue border-t-transparent rounded-full animate-spin"></div>
        <p className="text-slate-400 text-xs font-semibold tracking-wide animate-pulse">Calculating Visual Analytics...</p>
      </div>
    );
  }

  // Pie chart custom label rendering
  const renderCustomizedLabel = ({
    cx,
    cy,
    midAngle,
    innerRadius,
    outerRadius,
    percent,
  }: any) => {
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return percent > 0.05 ? (
      <text
        x={x}
        y={y}
        fill="white"
        textAnchor={x > cx ? 'start' : 'end'}
        dominantBaseline="central"
        className="text-[9px] font-bold"
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    ) : null;
  };

  // Process historical data for Net savings area chart
  const areaHistoryData = React.useMemo(() => {
    return monthlyHistory.map((item) => ({
      name: item.name,
      NetBalance: Number((item.income - item.expense).toFixed(2)),
    }));
  }, [monthlyHistory]);

  const hasExpenses = expenseBreakdown.length > 0;
  const hasHistory = monthlyHistory.length > 0;

  return (
    <div className="space-y-8 page-container">
      {/* Page Header */}
      <div>
        <h2 className="text-2xl md:text-3xl font-extrabold text-slate-800 tracking-tight">
          Visual Analytics
        </h2>
        <p className="text-slate-400 text-xs mt-1">
          Deep dive into category distributions and historical budget patterns.
        </p>
      </div>

      {/* Overview Metric Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card variant="white" hoverable={false} className="border-l-4 border-l-emerald-500">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Income This Month</p>
          <p className="text-xl font-extrabold text-slate-800 mt-1">
            {preferences.currency}{totalIncome.toLocaleString()}
          </p>
        </Card>
        <Card variant="white" hoverable={false} className="border-l-4 border-l-expense-red">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Expenses This Month</p>
          <p className="text-xl font-extrabold text-slate-800 mt-1">
            {preferences.currency}{totalExpenses.toLocaleString()}
          </p>
        </Card>
        <Card variant="white" hoverable={false} className={`border-l-4 ${netBalance >= 0 ? 'border-l-primary-blue' : 'border-l-orange-500'}`}>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Net Savings This Month</p>
          <p className={`text-xl font-extrabold mt-1 ${netBalance >= 0 ? 'text-slate-800' : 'text-expense-red'}`}>
            {netBalance < 0 ? '-' : ''}{preferences.currency}{Math.abs(netBalance).toLocaleString()}
          </p>
        </Card>
      </div>

      {/* Grid of Main Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Pie Chart: Expense Distribution */}
        <div className="lg:col-span-5">
          <Card
            variant="glass"
            title="Expense Distribution"
            subtitle="Breakdown of expenses by category"
            className="h-[400px] flex flex-col"
          >
            {!hasExpenses ? (
              <div className="flex-1 flex items-center justify-center">
                <EmptyState
                  title="No expense data"
                  description="Add an expense transaction to view category distributions."
                  actionText="Add Transaction"
                  onAction={onAddTransactionClick}
                />
              </div>
            ) : (
              <div className="flex-1 relative w-full h-full min-h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={expenseBreakdown}
                      cx="50%"
                      cy="48%"
                      labelLine={false}
                      label={renderCustomizedLabel}
                      outerRadius={95}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {expenseBreakdown.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={CATEGORY_COLORS[entry.name] || '#64748B'}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(((value: number) => [
                        `${preferences.currency}${value.toLocaleString()}`,
                        'Spent',
                      ]) as any)}
                      contentStyle={{
                        backgroundColor: 'rgba(255, 255, 255, 0.95)',
                        border: '1px solid #e2e8f0',
                        borderRadius: '16px',
                        fontSize: '11px',
                        boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.05)',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>

                {/* Inline color descriptors */}
                <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 pb-2 text-[10px] font-semibold text-slate-500 max-h-[70px] overflow-y-auto">
                  {expenseBreakdown.map((item) => (
                    <div key={item.name} className="flex items-center gap-1.5">
                      <span
                        className="w-2.5 h-2.5 rounded-md"
                        style={{ backgroundColor: CATEGORY_COLORS[item.name] || '#64748B' }}
                      />
                      <span>{item.name} ({item.percentage}%)</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Card>
        </div>

        {/* Bar Chart: Monthly Income vs Expenses */}
        <div className="lg:col-span-7">
          <Card
            variant="glass"
            title="Monthly Cashflow"
            subtitle="Income vs Expenses historical comparison"
            className="h-[400px] flex flex-col"
          >
            {!hasHistory ? (
              <div className="flex-1 flex items-center justify-center">
                <EmptyState
                  title="Insufficient History"
                  description="Add cashflow records across months to chart historical trends."
                  actionText="Add Transaction"
                  onAction={onAddTransactionClick}
                />
              </div>
            ) : (
              <div className="flex-1 w-full h-full min-h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={monthlyHistory}
                    margin={{ top: 20, right: 10, left: -10, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis
                      dataKey="name"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: '#94a3b8', fontSize: 10 }}
                    />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: '#94a3b8', fontSize: 10 }}
                    />
                    <Tooltip
                      formatter={(((value: number) => [`${preferences.currency}${value.toLocaleString()}`]) as any)}
                      contentStyle={{
                        backgroundColor: 'rgba(255, 255, 255, 0.95)',
                        border: '1px solid #e2e8f0',
                        borderRadius: '16px',
                        fontSize: '11px',
                      }}
                    />
                    <Legend
                      verticalAlign="top"
                      height={36}
                      iconType="circle"
                      iconSize={8}
                      wrapperStyle={{ fontSize: '11px', fontWeight: 600, color: '#64748b' }}
                    />
                    <Bar
                      dataKey="income"
                      name="Income"
                      fill="#10B981"
                      radius={[4, 4, 0, 0]}
                      maxBarSize={30}
                    />
                    <Bar
                      dataKey="expense"
                      name="Expense"
                      fill="#EF4444"
                      radius={[4, 4, 0, 0]}
                      maxBarSize={30}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* Extra Premium Area Chart: Net Savings over time */}
      {hasHistory && (
        <Card
          variant="glass"
          title="Wealth Accumulation Trend"
          subtitle="Monthly net savings trajectory"
          className="h-[300px] w-full flex flex-col"
        >
          <div className="flex-1 w-full h-full min-h-[180px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={areaHistoryData}
                margin={{ top: 15, right: 10, left: -10, bottom: 5 }}
              >
                <defs>
                  <linearGradient id="colorNet" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#4F46E5" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis
                  dataKey="name"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: '#94a3b8', fontSize: 10 }}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: '#94a3b8', fontSize: 10 }}
                />
                <Tooltip
                  formatter={(((value: number) => [`${preferences.currency}${value.toLocaleString()}`, 'Net Saved']) as any)}
                  contentStyle={{
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    border: '1px solid #e2e8f0',
                    borderRadius: '16px',
                    fontSize: '11px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="NetBalance"
                  name="Net Savings"
                  stroke="#4F46E5"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorNet)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}
    </div>
  );
};
