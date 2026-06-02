import { useMemo } from 'react';
import { useBudget } from '../context/BudgetContext';

export const useBudgetCalculations = (selectedMonthStr?: string) => {
  const { transactions } = useBudget();

  // Selected month string in 'YYYY-MM' format. Defaults to current calendar month.
  const activeMonthStr = useMemo(() => {
    if (selectedMonthStr) return selectedMonthStr;
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
  }, [selectedMonthStr]);

  return useMemo(() => {
    // 1. Filter transactions for the selected month
    const monthTransactions = transactions.filter((t) => t.date.startsWith(activeMonthStr));

    // 2. Monthly Summary Card Totals
    let totalIncome = 0;
    let totalExpenses = 0;

    monthTransactions.forEach((t) => {
      if (t.type === 'income') {
        totalIncome += t.amount;
      } else {
        totalExpenses += t.amount;
      }
    });

    const netBalance = totalIncome - totalExpenses;
    const savingsPercentage = totalIncome > 0 
      ? Math.max(0, Math.round(((totalIncome - totalExpenses) / totalIncome) * 100)) 
      : 0;

    // 3. Category breakdown (Expenses only)
    const categoryTotals: Record<string, number> = {};
    let totalExpenseForBreakdown = 0;

    monthTransactions.forEach((t) => {
      if (t.type === 'expense') {
        categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
        totalExpenseForBreakdown += t.amount;
      }
    });

    const expenseBreakdown = Object.keys(categoryTotals).map((cat) => {
      const amount = categoryTotals[cat];
      const percentage = totalExpenseForBreakdown > 0 
        ? Math.round((amount / totalExpenseForBreakdown) * 100) 
        : 0;
      return {
        name: cat,
        value: Number(amount.toFixed(2)),
        percentage,
      };
    }).sort((a, b) => b.value - a.value);

    // 4. All-time stats
    let allTimeIncome = 0;
    let allTimeExpense = 0;
    transactions.forEach((t) => {
      if (t.type === 'income') {
        allTimeIncome += t.amount;
      } else {
        allTimeExpense += t.amount;
      }
    });
    const allTimeBalance = allTimeIncome - allTimeExpense;

    // 5. Month-by-month historical data (e.g. for charts)
    // Gather last 6 months or all months in data
    const monthlyHistoryMap: Record<string, { month: string; income: number; expense: number }> = {};
    
    transactions.forEach((t) => {
      const mStr = t.date.substring(0, 7); // 'YYYY-MM'
      if (!monthlyHistoryMap[mStr]) {
        // Format display name e.g. "Jun 26"
        const [year, month] = mStr.split('-');
        const dateObj = new Date(Number(year), Number(month) - 1, 1);
        const name = dateObj.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
        
        monthlyHistoryMap[mStr] = {
          month: name,
          income: 0,
          expense: 0,
        };
      }
      if (t.type === 'income') {
        monthlyHistoryMap[mStr].income += t.amount;
      } else {
        monthlyHistoryMap[mStr].expense += t.amount;
      }
    });

    // Sort months chronological
    const monthlyHistory = Object.keys(monthlyHistoryMap)
      .sort((a, b) => a.localeCompare(b))
      .map((key) => ({
        key,
        name: monthlyHistoryMap[key].month,
        income: Number(monthlyHistoryMap[key].income.toFixed(2)),
        expense: Number(monthlyHistoryMap[key].expense.toFixed(2)),
      }));

    return {
      activeMonthStr,
      monthTransactions,
      totalIncome: Number(totalIncome.toFixed(2)),
      totalExpenses: Number(totalExpenses.toFixed(2)),
      netBalance: Number(netBalance.toFixed(2)),
      savingsPercentage,
      expenseBreakdown,
      allTimeIncome: Number(allTimeIncome.toFixed(2)),
      allTimeExpense: Number(allTimeExpense.toFixed(2)),
      allTimeBalance: Number(allTimeBalance.toFixed(2)),
      monthlyHistory,
    };
  }, [transactions, activeMonthStr]);
};
