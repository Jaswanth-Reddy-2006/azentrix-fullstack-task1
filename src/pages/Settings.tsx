import React, { useState } from 'react';
import { Download, Trash2, RefreshCw } from 'lucide-react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { useBudget } from '../context/BudgetContext';
import { useToast } from '../components/Toast';

export const Settings: React.FC = () => {
  const { preferences, transactions, updatePreferences, clearAllTransactions } = useBudget();
  const { showToast } = useToast();

  const [monthlyLimit, setMonthlyLimit] = useState(preferences.monthlyBudgetLimit.toString());
  const [savingsGoal, setSavingsGoal] = useState(preferences.monthlySavingsGoal.toString());
  const [currency, setCurrency] = useState(preferences.currency);
  const [theme, setTheme] = useState(preferences.theme);

  const handleSaveBudgetSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const limitNum = Number(monthlyLimit);
    const goalNum = Number(savingsGoal);

    if (isNaN(limitNum) || limitNum < 0) {
      showToast('Monthly spending limit must be a positive number', 'error');
      return;
    }
    if (isNaN(goalNum) || goalNum < 0 || goalNum > 100) {
      showToast('Savings goal must be a percentage between 0 and 100', 'error');
      return;
    }

    updatePreferences({
      monthlyBudgetLimit: limitNum,
      monthlySavingsGoal: goalNum,
    });
    showToast('Budget settings updated successfully!', 'success');
  };

  const handleSavePreferences = (e: React.FormEvent) => {
    e.preventDefault();
    updatePreferences({
      currency,
      theme,
    });
    showToast('Application preferences updated!', 'success');
  };

  const handleExportData = () => {
    if (transactions.length === 0) {
      showToast('No transactions to export', 'error');
      return;
    }
    try {
      const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(transactions, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', dataStr);
      downloadAnchor.setAttribute('download', `aura_budget_backup_${new Date().toISOString().substring(0, 10)}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      showToast('Data exported successfully!', 'success');
    } catch (err) {
      showToast('Failed to export data', 'error');
    }
  };

  const handleClearData = () => {
    if (window.confirm('Are you absolutely sure you want to clear all data? This cannot be undone.')) {
      clearAllTransactions();
      showToast('All transaction records wiped.', 'info');
    }
  };

  // Re-seed default mock transactions for showcase
  const handleRestoreDefaults = () => {
    if (window.confirm('Do you want to restore default mock transactions? This will overwrite your current ledger.')) {
      localStorage.removeItem('aura_budget_transactions');
      window.location.reload();
    }
  };

  return (
    <div className="space-y-8 page-container">
      {/* Page Header */}
      <div>
        <h2 className="text-2xl md:text-3xl font-extrabold text-slate-800 tracking-tight">
          Application Settings
        </h2>
        <p className="text-slate-400 text-xs mt-1">
          Customize currency symbols, spending thresholds, and manage your stored ledger.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Col: User Profile Info Card */}
        <div className="lg:col-span-1 space-y-6">
          <Card variant="glass" hoverable={false} className="text-center py-8">
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-primary-indigo to-accent-cyan flex items-center justify-center text-white text-2xl font-bold mx-auto shadow-md">
              JR
            </div>
            <h3 className="text-base font-bold text-slate-800 mt-4 leading-tight">Jaswanth Reddy</h3>
            <p className="text-[10px] text-slate-400 font-medium tracking-wider uppercase mt-1">Fullstack Developer</p>
            
            <div className="mt-8 border-t border-slate-100/50 pt-6 px-4 space-y-4">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400 font-medium">Account Tier</span>
                <span className="text-primary-indigo font-bold bg-indigo-50/50 px-2.5 py-1 rounded-lg border border-indigo-100">
                  Premium
                </span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400 font-medium">Total Transactions</span>
                <span className="text-slate-700 font-bold bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-100">
                  {transactions.length} items
                </span>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Col: Forms and database utility cards */}
        <div className="lg:col-span-2 space-y-6">
          {/* Card 1: Budget Configuration */}
          <Card
            variant="glass"
            title="Budget Configuration"
            subtitle="Set active thresholds and monthly target rates"
            hoverable={false}
          >
            <form onSubmit={handleSaveBudgetSettings} className="space-y-4 pt-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Monthly Spending Limit ({preferences.currency})
                  </label>
                  <input
                    type="text"
                    value={monthlyLimit}
                    onChange={(e) => setMonthlyLimit(e.target.value)}
                    placeholder="e.g. 3000"
                    className="w-full bg-slate-50/50 border border-slate-200 rounded-2xl py-3 px-4 text-xs font-semibold text-slate-700 focus:outline-none focus:border-slate-300 focus:bg-white transition-all"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Savings Goal Target (%)
                  </label>
                  <input
                    type="text"
                    value={savingsGoal}
                    onChange={(e) => setSavingsGoal(e.target.value)}
                    placeholder="e.g. 20"
                    className="w-full bg-slate-50/50 border border-slate-200 rounded-2xl py-3 px-4 text-xs font-semibold text-slate-700 focus:outline-none focus:border-slate-300 focus:bg-white transition-all"
                  />
                </div>
              </div>
              <div className="flex justify-end pt-2">
                <Button type="submit" variant="primary" size="sm">
                  Save Budget Metrics
                </Button>
              </div>
            </form>
          </Card>

          {/* Card 2: App Preferences */}
          <Card
            variant="glass"
            title="General Preferences"
            subtitle="Set base display currency and layout theme settings"
            hoverable={false}
          >
            <form onSubmit={handleSavePreferences} className="space-y-4 pt-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Base Currency Symbol
                  </label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="w-full bg-slate-50/50 border border-slate-200 rounded-2xl py-3 px-4 text-xs font-semibold text-slate-700 focus:outline-none focus:border-slate-300 focus:bg-white transition-all cursor-pointer"
                  >
                    <option value="$">$ (USD)</option>
                    <option value="€">€ (EUR)</option>
                    <option value="£">£ (GBP)</option>
                    <option value="₹">₹ (INR)</option>
                    <option value="¥">¥ (JPY)</option>
                    <option value="₪">₪ (ILS)</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Interface Theme Mode
                  </label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setTheme('light')}
                      className={`flex-1 flex items-center justify-center gap-2 py-3 border rounded-2xl text-xs font-semibold transition-all cursor-pointer ${
                        theme === 'light'
                          ? 'border-indigo-200 bg-indigo-50/50 text-primary-indigo shadow-xs'
                          : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                      }`}
                    >
                      Sun theme
                    </button>
                    <button
                      type="button"
                      onClick={() => setTheme('dark')}
                      className={`flex-1 flex items-center justify-center gap-2 py-3 border rounded-2xl text-xs font-semibold transition-all cursor-pointer ${
                        theme === 'dark'
                          ? 'border-indigo-200 bg-indigo-50/50 text-primary-indigo shadow-xs'
                          : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                      }`}
                    >
                      Moon theme
                    </button>
                  </div>
                </div>
              </div>
              <div className="flex justify-end pt-2">
                <Button type="submit" variant="primary" size="sm">
                  Save General Settings
                </Button>
              </div>
            </form>
          </Card>

          {/* Card 3: Storage Utilities */}
          <Card
            variant="glass"
            title="Database & Storage Operations"
            subtitle="Back up transaction dumps or restore default settings"
            hoverable={false}
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<Download className="w-4 h-4" />}
                onClick={handleExportData}
              >
                Export JSON
              </Button>
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<RefreshCw className="w-4 h-4" />}
                onClick={handleRestoreDefaults}
              >
                Reset Default Data
              </Button>
              <Button
                variant="danger"
                size="sm"
                leftIcon={<Trash2 className="w-4 h-4" />}
                onClick={handleClearData}
              >
                Clear Database
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
