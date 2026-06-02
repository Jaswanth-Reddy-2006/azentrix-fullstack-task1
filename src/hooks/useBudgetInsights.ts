import { useMemo } from 'react';
import { useBudget } from '../context/BudgetContext';
import { useBudgetCalculations } from './useBudgetCalculations';

export interface BudgetInsight {
  id: string;
  type: 'warning' | 'success' | 'info';
  title: string;
  description: string;
  category?: string;
}

export const useBudgetInsights = (selectedMonthStr?: string) => {
  const { preferences, transactions } = useBudget();
  const calcs = useBudgetCalculations(selectedMonthStr);
  const activeMonthStr = calcs.activeMonthStr;

  return useMemo(() => {
    const insights: BudgetInsight[] = [];
    const { totalExpenses, totalIncome, savingsPercentage, expenseBreakdown } = calcs;

    // 1. Budget Limit Warning
    const budgetLimit = preferences.monthlyBudgetLimit;
    if (budgetLimit > 0 && totalExpenses > 0) {
      const spendRatio = (totalExpenses / budgetLimit) * 100;
      if (spendRatio >= 100) {
        insights.push({
          id: 'insight-budget-exceeded',
          type: 'warning',
          title: 'Budget Limit Exceeded!',
          description: `You have spent ${preferences.currency}${totalExpenses.toLocaleString()} which is ${Math.round(spendRatio - 100)}% over your monthly limit of ${preferences.currency}${budgetLimit.toLocaleString()}.`,
        });
      } else if (spendRatio >= 85) {
        insights.push({
          id: 'insight-budget-critical',
          type: 'warning',
          title: 'Budget Limit Critical',
          description: `Warning: You have reached ${Math.round(spendRatio)}% of your monthly budget limit. You have only ${preferences.currency}${Math.round(budgetLimit - totalExpenses)} remaining.`,
        });
      } else if (spendRatio >= 70) {
        insights.push({
          id: 'insight-budget-warning',
          type: 'info',
          title: 'Approaching Budget Limit',
          description: `You have utilized ${Math.round(spendRatio)}% of your monthly budget. Watch your discretionary spending.`,
        });
      }
    }

    // 2. Savings Goal Insights
    const savingsGoal = preferences.monthlySavingsGoal; // e.g. 30%
    if (totalIncome > 0) {
      if (savingsPercentage >= savingsGoal) {
        insights.push({
          id: 'insight-savings-success',
          type: 'success',
          title: 'Savings Goal Achieved!',
          description: `Excellent work! Your savings rate is currently ${savingsPercentage}%, exceeding your target goal of ${savingsGoal}%.`,
        });
      } else if (savingsPercentage > 0) {
        insights.push({
          id: 'insight-savings-short',
          type: 'info',
          title: 'Savings Target Progress',
          description: `Your savings rate is ${savingsPercentage}%. You are ${savingsGoal - savingsPercentage}% away from your ${savingsGoal}% monthly savings goal.`,
        });
      } else {
        insights.push({
          id: 'insight-savings-none',
          type: 'warning',
          title: 'Zero Net Savings',
          description: `Your expenses equal or exceed your income this month. Review your categories to find saving opportunities.`,
        });
      }
    }

    // 3. Category Spending Concentration
    if (expenseBreakdown.length > 0 && totalExpenses > 0) {
      // Find the highest expense category
      const highest = expenseBreakdown[0];
      if (highest.percentage >= 35) {
        insights.push({
          id: 'insight-category-concentration',
          type: 'warning',
          title: `High ${highest.name} Spending`,
          description: `You spent ${highest.percentage}% of your entire budget on ${highest.name} this month. Consider setting a category-specific sub-budget.`,
          category: highest.name,
        });
      }
    }

    // 4. Month-over-Month Spending Comparison (e.g. comparing active month with previous month)
    // Let's find previous month in 'YYYY-MM'
    const [year, month] = activeMonthStr.split('-');
    const prevMonthDate = new Date(Number(year), Number(month) - 2, 1);
    const prevMonthStr = `${prevMonthDate.getFullYear()}-${String(prevMonthDate.getMonth() + 1).padStart(2, '0')}`;
    
    // Check if there are transactions in previous month to compare MoM
    const prevMonthTransactions = transactions.filter((t) => t.date.startsWith(prevMonthStr));
    if (prevMonthTransactions.length > 0) {
      // Compare Food expenses specifically, or overall expenses
      let prevFood = 0;
      let currFood = 0;
      
      transactions.forEach((t) => {
        if (t.category === 'Food' && t.type === 'expense') {
          if (t.date.startsWith(prevMonthStr)) prevFood += t.amount;
          if (t.date.startsWith(activeMonthStr)) currFood += t.amount;
        }
      });

      if (prevFood > 0 && currFood > prevFood) {
        const increasePct = Math.round(((currFood - prevFood) / prevFood) * 100);
        if (increasePct >= 10) {
          insights.push({
            id: 'insight-food-increase',
            type: 'info',
            title: 'Food Expenses Increased',
            description: `Your food expenses increased by ${increasePct}% compared to last month (${preferences.currency}${currFood.toFixed(2)} vs ${preferences.currency}${prevFood.toFixed(2)}).`,
          });
        }
      }

      // Check overall spending trend
      let prevTotalExpense = 0;
      prevMonthTransactions.forEach(t => { if (t.type === 'expense') prevTotalExpense += t.amount; });

      if (prevTotalExpense > 0 && totalExpenses < prevTotalExpense) {
        const savingsMoM = Math.round(((prevTotalExpense - totalExpenses) / prevTotalExpense) * 100);
        if (savingsMoM >= 5) {
          insights.push({
            id: 'insight-spending-reduced',
            type: 'success',
            title: 'Smart Spending Habits!',
            description: `Great job! Your overall monthly expenses are ${savingsMoM}% lower than last month. Keep it up!`,
          });
        }
      }
    }

    // Default insight if none generated
    if (insights.length === 0) {
      insights.push({
        id: 'insight-default',
        type: 'info',
        title: 'Insights are loading',
        description: 'Add more transactions and set goals to unlock personalized budget insights.',
      });
    }

    return insights;
  }, [calcs, preferences, transactions, activeMonthStr]);
};
