import React from 'react';
import {
  ArrowUpRight,
  ArrowDownLeft,
  Wallet,
  PiggyBank,
  AlertTriangle,
  CheckCircle,
  Info,
  Plus,
} from 'lucide-react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { EmptyState } from '../components/EmptyState';
import { CategoryBadge } from '../components/CategoryBadge';
import { useAuth } from '../context/AuthContext';
import { useBudget } from '../context/BudgetContext';
import { useBudgetCalculations } from '../hooks/useBudgetCalculations';
import { useBudgetInsights } from '../hooks/useBudgetInsights';
import type { BudgetInsight } from '../hooks/useBudgetInsights';
import { getRelativeDate } from '../utils/dateHelpers';
import { getCategoryDetail } from '../utils/categoryHelpers';

interface DashboardProps {
  selectedMonth: string;
  onAddTransactionClick: () => void;
  onEditTransactionClick: (id: string) => void;
  onDeleteTransactionClick: (id: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  selectedMonth,
  onAddTransactionClick,
  onEditTransactionClick,
  onDeleteTransactionClick,
}) => {
  const { user } = useAuth();
  const { preferences } = useBudget();
  const calcs = useBudgetCalculations(selectedMonth);
  const insights = useBudgetInsights(selectedMonth);

  const {
    totalIncome,
    totalExpenses,
    netBalance,
    savingsPercentage,
    monthTransactions,
  } = calcs;

  // Filter out recent 5 transactions for the selected month
  const recentTransactions = React.useMemo(() => {
    return [...monthTransactions]
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 5);
  }, [monthTransactions]);

  const cards = [
    {
      title: 'Total Income',
      value: totalIncome,
      type: 'income',
      icon: <ArrowUpRight className="w-5 h-5 text-emerald-600" />,
      colorClass: 'text-emerald-600 bg-emerald-50 border-emerald-100/50',
      gradientClass: 'from-emerald-500/5 to-teal-500/5',
      note: 'Added this month',
    },
    {
      title: 'Total Expenses',
      value: totalExpenses,
      type: 'expense',
      icon: <ArrowDownLeft className="w-5 h-5 text-expense-red" />,
      colorClass: 'text-expense-red bg-red-50 border-red-100/50',
      gradientClass: 'from-red-500/5 to-rose-500/5',
      note: 'Spent this month',
    },
    {
      title: 'Current Balance',
      value: netBalance,
      type: 'balance',
      icon: <Wallet className="w-5 h-5 text-primary-blue" />,
      colorClass: 'text-primary-blue bg-blue-50 border-blue-100/50',
      gradientClass: 'from-primary-blue/5 to-primary-indigo/5',
      note: 'Net month balance',
    },
    {
      title: 'Savings Rate',
      value: savingsPercentage,
      type: 'savings',
      icon: <PiggyBank className="w-5 h-5 text-purple-600" />,
      colorClass: 'text-purple-600 bg-purple-50 border-purple-100/50',
      gradientClass: 'from-purple-500/5 to-pink-500/5',
      note: `Target: ${preferences.monthlySavingsGoal}%`,
    },
  ];

  const getInsightIcon = (type: BudgetInsight['type']) => {
    switch (type) {
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-warning-orange" />;
      case 'success':
        return <CheckCircle className="w-5 h-5 text-accent-emerald" />;
      case 'info':
      default:
        return <Info className="w-5 h-5 text-primary-blue" />;
    }
  };

  const getInsightColor = (type: BudgetInsight['type']) => {
    switch (type) {
      case 'warning':
        return 'border-orange-100/80 bg-orange-50/40 text-slate-700';
      case 'success':
        return 'border-emerald-100/80 bg-emerald-50/40 text-slate-700';
      case 'info':
      default:
        return 'border-blue-100/80 bg-blue-50/40 text-slate-700';
    }
  };

  return (
    <div className="space-y-8 page-container">
      {/* Welcome header card */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-slate-800 tracking-tight">
            Hello, {user?.name || 'User'} 👋
          </h2>
          <p className="text-slate-400 text-xs mt-1">
            Keep track of your income, expenses, and savings goals.
          </p>
        </div>
        <Button
          variant="primary"
          leftIcon={<Plus className="w-4 h-4" />}
          onClick={onAddTransactionClick}
          className="shadow-lg"
        >
          Add Transaction
        </Button>
      </div>

      {/* Summary Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card) => {
          const isNegative = card.type === 'balance' && card.value < 0;
          return (
            <Card
              key={card.title}
              variant="glass"
              padding="md"
              className={`relative overflow-hidden bg-gradient-to-br ${card.gradientClass}`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  {card.title}
                </span>
                <div className={`w-8.5 h-8.5 rounded-xl border flex items-center justify-center ${card.colorClass}`}>
                  {card.icon}
                </div>
              </div>
              <div className="mt-4 flex items-baseline gap-1">
                <span className={`text-2xl font-bold tracking-tight ${isNegative ? 'text-expense-red' : 'text-slate-800'}`}>
                  {card.type === 'savings' ? '' : preferences.currency}
                  {Math.abs(card.value).toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                  {card.type === 'savings' ? '%' : ''}
                </span>
              </div>
              <div className="mt-1.5 flex items-center gap-1.5">
                <span className="text-[10px] text-slate-400 font-medium">
                  {card.note}
                </span>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Analytics widgets and activity list */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Recent Transactions Widget */}
        <div className="lg:col-span-7 flex flex-col h-full">
          <Card
            variant="glass"
            title="Recent Activity"
            subtitle="Latest transactions for this month"
            padding="none"
            className="flex-1 flex flex-col"
            headerAction={
              <button
                onClick={onAddTransactionClick}
                className="text-xs text-primary-indigo hover:text-indigo-700 font-semibold cursor-pointer"
              >
                Add New
              </button>
            }
          >
            {recentTransactions.length === 0 ? (
              <div className="p-8 flex-1 flex items-center justify-center">
                <EmptyState
                  title="No transactions found"
                  description="Add an income or expense transaction to populate your dashboard."
                  actionText="Create Transaction"
                  onAction={onAddTransactionClick}
                />
              </div>
            ) : (
              <div className="divide-y divide-slate-100/50 flex-1 flex flex-col">
                {recentTransactions.map((tx) => {
                  const { icon, badgeClass } = getCategoryDetail(tx.category);
                  const isIncome = tx.type === 'income';

                  return (
                    <div
                      key={tx.id}
                      className="group flex items-center justify-between p-4 hover:bg-slate-50/50 transition-colors duration-150"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {/* Category icon */}
                        <div className={`w-9.5 h-9.5 rounded-xl border flex items-center justify-center shrink-0 ${badgeClass}`}>
                          {icon}
                        </div>
                        {/* Title & Date */}
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-slate-700 truncate">
                            {tx.title}
                          </p>
                          <p className="text-[10px] text-slate-400 mt-0.5">
                            {getRelativeDate(tx.date)}
                          </p>
                        </div>
                      </div>

                      {/* Right Section: Amount and quick actions */}
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className={`text-xs font-bold ${isIncome ? 'text-accent-emerald' : 'text-expense-red'}`}>
                            {isIncome ? '+' : '-'}{preferences.currency}
                            {tx.amount.toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </p>
                          <CategoryBadge
                            category={tx.category}
                            showIcon={false}
                            className="mt-0.5 text-[9px] px-1.5 py-0"
                          />
                        </div>
                        
                        {/* Quick Edit/Delete on Desktop Hover */}
                        <div className="hidden group-hover:flex items-center gap-1">
                          <button
                            onClick={() => onEditTransactionClick(tx.id)}
                            className="text-[10px] text-indigo-600 hover:text-indigo-800 bg-indigo-50/50 hover:bg-indigo-50 border border-indigo-100 rounded-md px-1.5 py-0.5 font-medium transition-colors cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => onDeleteTransactionClick(tx.id)}
                            className="text-[10px] text-expense-red hover:text-red-700 bg-red-50/50 hover:bg-red-50 border border-red-100 rounded-md px-1.5 py-0.5 font-medium transition-colors cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>

        {/* Financial Insights Widget */}
        <div className="lg:col-span-5 flex flex-col h-full">
          <Card
            variant="glass"
            title="Aura AI Insights"
            subtitle="Contextual insights based on your spending patterns"
            className="flex-1 flex flex-col"
          >
            <div className="space-y-4 flex-1">
              {insights.map((insight) => (
                <div
                  key={insight.id}
                  className={`flex gap-3.5 p-4 rounded-2xl border ${getInsightColor(insight.type)}`}
                >
                  <div className="mt-0.5 shrink-0">
                    {getInsightIcon(insight.type)}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800">
                      {insight.title}
                    </h4>
                    <p className="text-[11px] text-slate-500 leading-relaxed mt-1">
                      {insight.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
