import React, { useState } from 'react';
import {
  Download,
  Trash2,
  RefreshCw,
  Sun,
  Moon,
  Shield,
  Plus,
  X,
  Tag,
  Zap,
  CreditCard,
  Check,
  FileText,
} from 'lucide-react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { useAuthStore } from '../../application/store/authStore';
import { usePreferencesStore, DEFAULT_CATEGORIES } from '../../application/store/preferencesStore';
import { useToastStore } from '../../application/store/toastStore';
import { useTransactions, useClearAllTransactions, useSeedTransactions } from '../../application/queries/useTransactionQueries';

export const Settings: React.FC = () => {
  const { user } = useAuthStore();
  const {
    theme,
    currency,
    monthlyBudgetLimit,
    monthlySavingsGoal,
    categories,
    updatePreferences,
    addCategory,
    removeCategory,
    resetDefaultData,
  } = usePreferencesStore();
  
  const { showToast } = useToastStore();
  const clearAllMutation = useClearAllTransactions();
  const seedMutation = useSeedTransactions();

  // Load transactions for backup download
  const { data: txData } = useTransactions({ limit: 1000 });
  const transactions = txData?.transactions || [];

  const [limit, setLimit] = useState(monthlyBudgetLimit.toString());
  const [goal, setGoal] = useState(monthlySavingsGoal.toString());
  const [newCategory, setNewCategory] = useState('');

  // Segmented Control tab state
  const [activeTab, setActiveTab] = useState<'general' | 'categories' | 'billing'>('general');

  // Business billing details state
  const [selectedPlan, setSelectedPlan] = useState<'starter' | 'growth' | 'enterprise'>('growth');
  const [cardNumber, setCardNumber] = useState('4111 2222 3333 4242');
  const [cardHolder, setCardHolder] = useState(user?.name || 'Acme Corp');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvc, setCardCvc] = useState('999');
  const [isEditingPayment, setIsEditingPayment] = useState(false);

  // Temporary payment inputs
  const [tempCardNumber, setTempCardNumber] = useState('');
  const [tempCardHolder, setTempCardHolder] = useState('');
  const [tempExpiry, setTempExpiry] = useState('');
  const [tempCvc, setTempCvc] = useState('');

  const handleSaveBudgetSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const limitNum = Number(limit);
    const goalNum = Number(goal);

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
    showToast('Budget thresholds updated successfully!', 'success');
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newCategory.trim();
    if (!trimmed) {
      showToast('Category name cannot be empty', 'error');
      return;
    }
    if (trimmed.length > 50) {
      showToast('Category name too long (max 50 characters)', 'error');
      return;
    }
    if (categories.includes(trimmed)) {
      showToast('This category already exists', 'error');
      return;
    }
    addCategory(trimmed);
    setNewCategory('');
    showToast(`Category "${trimmed}" added successfully!`, 'success');
  };

  const handleRemoveCategory = (cat: string) => {
    if (cat === 'Other') {
      showToast('"Other" is a system category and cannot be removed', 'error');
      return;
    }
    removeCategory(cat);
    showToast(`Category "${cat}" removed`, 'success');
  };

  const handleExportData = () => {
    if (transactions.length === 0) {
      showToast('No transaction records to back up.', 'error');
      return;
    }
    try {
      const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(transactions, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', dataStr);
      downloadAnchor.setAttribute('download', `budgetflow_backup_${new Date().toISOString().substring(0, 10)}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      showToast('Transaction backup downloaded successfully!', 'success');
    } catch (err) {
      showToast('Failed to export transaction database.', 'error');
    }
  };

  const handleSeedData = async () => {
    try {
      const result = await seedMutation.mutateAsync();
      showToast(`Successfully loaded ${result.count} sample transactions!`, 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to seed sample data.', 'error');
    }
  };

  const handleClearData = async () => {
    if (window.confirm('Are you absolutely sure you want to clear your entire ledger? This action is irreversible.')) {
      try {
        await clearAllMutation.mutateAsync();
        showToast('All transaction records have been wiped successfully.', 'success');
      } catch (err: any) {
        showToast(err.message || 'Failed to clear transaction ledger.', 'error');
      }
    }
  };

  const handleRestoreDefaults = () => {
    if (window.confirm('Reset application settings to defaults? Your transactions will remain safe.')) {
      resetDefaultData();
      setLimit('3000');
      setGoal('30');
      showToast('Preferences reset to default values.', 'success');
    }
  };

  // Payment method handlers
  const triggerEditPayment = () => {
    setTempCardNumber(cardNumber);
    setTempCardHolder(cardHolder);
    setTempExpiry(cardExpiry);
    setTempCvc(cardCvc);
    setIsEditingPayment(true);
  };

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, '');
    val = val.substring(0, 16);
    const matches = val.match(/.{1,4}/g);
    const formatted = matches ? matches.join(' ') : '';
    setTempCardNumber(formatted);
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, '');
    val = val.substring(0, 4);
    if (val.length > 2) {
      val = val.substring(0, 2) + '/' + val.substring(2);
    }
    setTempExpiry(val);
  };

  const handleCvcChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, '');
    val = val.substring(0, 3);
    setTempCvc(val);
  };

  const handleSavePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (tempCardNumber.replace(/\s/g, '').length !== 16) {
      showToast('Please enter a valid 16-digit card number', 'error');
      return;
    }
    if (!tempExpiry.includes('/') || tempExpiry.length < 5) {
      showToast('Please enter an expiry date in MM/YY format', 'error');
      return;
    }
    if (tempCvc.length < 3) {
      showToast('Please enter a 3-digit CVC code', 'error');
      return;
    }
    setCardNumber(tempCardNumber);
    setCardHolder(tempCardHolder);
    setCardExpiry(tempExpiry);
    setCardCvc(tempCvc);
    setIsEditingPayment(false);
    showToast('Payment details successfully saved!', 'success');
  };

  const handleUpgradePlan = (plan: 'starter' | 'growth' | 'enterprise') => {
    if (plan === selectedPlan) {
      showToast(`Already subscribed to the ${plan.toUpperCase()} tier.`, 'success');
      return;
    }
    setSelectedPlan(plan);
    showToast(`Successfully upgraded business to the ${plan.toUpperCase()} tier!`, 'success');
  };

  // Mock invoice receipt download
  const handleDownloadInvoice = (invId: string, billingDate: string, amount: string) => {
    try {
      const invoiceData = `
======================================================
                 BUDGETFLOW LEDGER
               BUSINESS APP RECEIPT
======================================================
Invoice ID   : ${invId}
Billing Date : ${billingDate}
Account User : ${user?.email || 'test@budgetflow.com'}
Subscriber   : ${cardHolder || 'Acme Corp'}
Plan Tier    : ${selectedPlan.toUpperCase()} Business Suite
Amount Paid  : ${amount}
Status       : PAID (Transaction Processed)
------------------------------------------------------
All rates include standard local VAT and cloud service fees.
Thank you for supporting BudgetFlow!
Support: billing@budgetflow.com
======================================================
      `;
      const dataStr = 'data:text/plain;charset=utf-8,' + encodeURIComponent(invoiceData);
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', dataStr);
      downloadAnchor.setAttribute('download', `receipt_${invId}.txt`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      showToast(`Invoice ${invId} downloaded successfully!`, 'success');
    } catch (err) {
      showToast('Failed to download invoice receipt.', 'error');
    }
  };

  const userInitials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .substring(0, 2)
        .toUpperCase()
    : 'US';

  const isDefault = (cat: string) => DEFAULT_CATEGORIES.includes(cat);

  const mockInvoices = [
    { id: 'INV-2026-004', date: 'May 15, 2026', plan: 'Growth Plan', amount: '$19.00', status: 'Paid' },
    { id: 'INV-2026-003', date: 'Apr 15, 2026', plan: 'Growth Plan', amount: '$19.00', status: 'Paid' },
    { id: 'INV-2026-002', date: 'Mar 15, 2026', plan: 'Growth Plan', amount: '$19.00', status: 'Paid' },
    { id: 'INV-2026-001', date: 'Feb 15, 2026', plan: 'Starter Trial', amount: '$0.00', status: 'Paid' },
  ];

  return (
    <div className="space-y-8 page-container">
      {/* Page Header */}
      <div>
        <h2 className="text-2xl md:text-3xl font-extrabold text-slate-800 tracking-tight">
          Application Settings
        </h2>
        <p className="text-slate-400 text-xs mt-1">
          Customize categories, currency, spending thresholds, and manage your stored ledger.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Col: User Profile Info Card */}
        <div className="lg:col-span-1 space-y-6">
          <Card variant="glass" hoverable={false} className="text-center py-8 shimmer-border">
            {user?.avatar ? (
              <img
                src={user.avatar}
                alt={user.name}
                className="w-20 h-20 rounded-3xl object-cover border-2 border-purple-200 shadow-md mx-auto"
              />
            ) : (
              <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-purple-600 to-violet-500 flex items-center justify-center text-white text-2xl font-bold mx-auto shadow-lg shadow-purple-500/20">
                {userInitials}
              </div>
            )}
            <h3 className="text-base font-bold text-slate-800 mt-4 leading-tight">{user?.name}</h3>
            <p className="text-[10px] text-slate-400 font-medium tracking-wider uppercase mt-1">
              Account Owner ({selectedPlan.toUpperCase()})
            </p>
            
            <div className="mt-8 border-t border-purple-100/50 pt-6 px-4 space-y-4">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400 font-medium">Security Status</span>
                <span className={`font-bold px-2.5 py-1 rounded-lg border flex items-center gap-1 text-[10px] ${
                  user?.isTwoFactorEnabled 
                    ? 'text-emerald-600 bg-emerald-50/50 border-emerald-100'
                    : 'text-amber-600 bg-amber-50/50 border-amber-100'
                }`}>
                  <Shield className="w-3 h-3" />
                  {user?.isTwoFactorEnabled ? '2FA Enabled' : '2FA Inactive'}
                </span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400 font-medium">Cloud Database</span>
                <span className="text-slate-700 font-bold bg-purple-50 px-2.5 py-1 rounded-lg border border-purple-100">
                  {transactions.length} items
                </span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400 font-medium">Categories</span>
                <span className="text-slate-700 font-bold bg-purple-50 px-2.5 py-1 rounded-lg border border-purple-100">
                  {categories.length} active
                </span>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Col: Tabs and Forms */}
        <div className="lg:col-span-2 space-y-6">
          {/* Segmented Control Navigation Tabs */}
          <div className="flex bg-purple-50/50 backdrop-blur-md p-1.5 rounded-2xl border border-purple-100 gap-1">
            <button
              onClick={() => setActiveTab('general')}
              className={`flex-1 py-3 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
                activeTab === 'general'
                  ? 'bg-white text-purple-900 shadow-sm border border-purple-100/50'
                  : 'text-slate-500 hover:text-purple-600 hover:bg-white/40'
              }`}
            >
              General & Budget
            </button>
            <button
              onClick={() => setActiveTab('categories')}
              className={`flex-1 py-3 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
                activeTab === 'categories'
                  ? 'bg-white text-purple-900 shadow-sm border border-purple-100/50'
                  : 'text-slate-500 hover:text-purple-600 hover:bg-white/40'
              }`}
            >
              Categories
            </button>
            <button
              onClick={() => setActiveTab('billing')}
              className={`flex-1 py-3 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
                activeTab === 'billing'
                  ? 'bg-white text-purple-900 shadow-sm border border-purple-100/50'
                  : 'text-slate-500 hover:text-purple-600 hover:bg-white/40'
              }`}
            >
              <Zap className="w-4 h-4 text-purple-600 animate-pulse" />
              Billing
            </button>
          </div>

          {/* TAB 1: General & Budget */}
          {activeTab === 'general' && (
            <div className="space-y-6">
              {/* Card 2: Budget Configuration */}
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
                        Monthly Spending Limit ({currency})
                      </label>
                      <input
                        type="text"
                        value={limit}
                        onChange={(e) => setLimit(e.target.value)}
                        placeholder="e.g. 3000"
                        className="w-full bg-purple-50/30 border border-purple-200/50 rounded-xl py-3 px-4 text-xs font-semibold text-slate-700 focus:outline-none focus:border-purple-400 focus:bg-white transition-all"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        Savings Goal Target (%)
                      </label>
                      <input
                        type="text"
                        value={goal}
                        onChange={(e) => setGoal(e.target.value)}
                        placeholder="e.g. 20"
                        className="w-full bg-purple-50/30 border border-purple-200/50 rounded-xl py-3 px-4 text-xs font-semibold text-slate-700 focus:outline-none focus:border-purple-400 focus:bg-white transition-all"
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

              {/* Card 3: App Preferences */}
              <Card
                variant="glass"
                title="General Preferences"
                subtitle="Set base display currency and layout theme settings"
                hoverable={false}
              >
                <div className="space-y-4 pt-2">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        Base Currency Symbol
                      </label>
                      <select
                        value={currency}
                        onChange={(e) => updatePreferences({ currency: e.target.value })}
                        className="w-full bg-purple-50/30 border border-purple-200/50 rounded-xl py-3 px-4 text-xs font-semibold text-slate-700 focus:outline-none focus:border-purple-400 focus:bg-white transition-all cursor-pointer"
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
                          onClick={() => updatePreferences({ theme: 'light' })}
                          className={`flex-1 flex items-center justify-center gap-2 py-3 border rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                            theme === 'light'
                              ? 'border-purple-300 bg-purple-50 text-purple-700 shadow-sm'
                              : 'border-slate-200 text-slate-500 hover:bg-purple-50/30'
                          }`}
                        >
                          <Sun className="w-4 h-4" />
                          Light
                        </button>
                        <button
                          type="button"
                          onClick={() => updatePreferences({ theme: 'dark' })}
                          className={`flex-1 flex items-center justify-center gap-2 py-3 border rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                            theme === 'dark'
                              ? 'border-purple-300 bg-purple-50 text-purple-700 shadow-sm'
                              : 'border-slate-200 text-slate-500 hover:bg-purple-50/30'
                          }`}
                        >
                          <Moon className="w-4 h-4" />
                          Dark
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>

              {/* Card 4: Storage Utilities */}
              <Card
                variant="glass"
                title="Database & Storage Operations"
                subtitle="Back up transaction dumps, load demo data, or restore default settings"
                hoverable={false}
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    leftIcon={<Zap className="w-4 h-4" />}
                    onClick={handleSeedData}
                    isLoading={seedMutation.isPending}
                    className="w-full text-xs py-3 rounded-xl cursor-pointer"
                  >
                    Load Sample Data
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    leftIcon={<Download className="w-4 h-4" />}
                    onClick={handleExportData}
                    className="w-full text-xs py-3 rounded-xl cursor-pointer"
                  >
                    Export JSON
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    leftIcon={<RefreshCw className="w-4 h-4" />}
                    onClick={handleRestoreDefaults}
                    className="w-full text-xs py-3 rounded-xl cursor-pointer"
                  >
                    Reset Settings
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    leftIcon={<Trash2 className="w-4 h-4" />}
                    onClick={handleClearData}
                    isLoading={clearAllMutation.isPending}
                    className="w-full text-xs py-3 rounded-xl cursor-pointer"
                  >
                    Clear Ledger
                  </Button>
                </div>
              </Card>
            </div>
          )}

          {/* TAB 2: Categories */}
          {activeTab === 'categories' && (
            <Card
              variant="glass"
              title="Category Management"
              subtitle="Add or remove transaction categories for your ledger and analysis"
              hoverable={false}
            >
              <div className="space-y-4 pt-2">
                {/* Add Category form */}
                <form onSubmit={handleAddCategory} className="flex gap-3">
                  <div className="flex-1 relative">
                    <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      placeholder="Enter new category name..."
                      maxLength={50}
                      className="w-full bg-purple-50/30 border border-purple-200/50 rounded-xl py-2.5 pl-10 pr-4 text-xs font-semibold text-slate-700 focus:outline-none focus:border-purple-400 focus:bg-white transition-all placeholder:text-slate-300"
                    />
                  </div>
                  <Button type="submit" variant="primary" size="sm" leftIcon={<Plus className="w-4 h-4" />}>
                    Add
                  </Button>
                </form>

                {/* Category chips */}
                <div className="flex flex-wrap gap-2">
                  {categories.map((cat) => (
                    <div
                      key={cat}
                      className={`group flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                        isDefault(cat)
                          ? 'bg-purple-50 text-purple-700 border border-purple-100'
                          : 'bg-violet-50 text-violet-700 border border-violet-200 shadow-sm'
                      }`}
                    >
                      <span>{cat}</span>
                      {cat !== 'Other' && (
                        <button
                          type="button"
                          onClick={() => handleRemoveCategory(cat)}
                          className="opacity-0 group-hover:opacity-100 hover:text-rose-500 transition-all cursor-pointer p-0.5 rounded-full hover:bg-rose-50"
                          title={`Remove "${cat}"`}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <p className="text-[10px] text-slate-400">
                  {categories.length} categories active · Hover over a chip and click ✕ to remove · "Other" cannot be removed
                </p>
              </div>
            </Card>
          )}

          {/* TAB 3: Business Billing & Subscription */}
          {activeTab === 'billing' && (
            <div className="space-y-6">
              {/* Card A: Choose Pricing Tiers */}
              <Card
                variant="glass"
                title="Business Subscription Plan"
                subtitle="Select the best fiscal plan for your small business growth"
                hoverable={false}
              >
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-2">
                  {/* Starter Tier */}
                  <div className={`p-4 rounded-2xl border transition-all flex flex-col justify-between ${
                    selectedPlan === 'starter'
                      ? 'border-purple-300 bg-purple-50/20'
                      : 'border-slate-100 bg-white hover:border-slate-200'
                  }`}>
                    <div>
                      <div className="flex justify-between items-start">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Starter</span>
                        {selectedPlan === 'starter' && (
                          <span className="bg-purple-100 text-purple-700 text-[8px] font-black px-1.5 py-0.5 rounded-md">Active</span>
                        )}
                      </div>
                      <h4 className="text-xl font-extrabold text-slate-800 tracking-tight mt-2">$0 <span className="text-[10px] text-slate-400 font-semibold">/mo</span></h4>
                      <p className="text-[9px] text-slate-400 mt-1">For basic personal ledger auditing</p>
                      
                      <ul className="mt-4 space-y-2 text-[10px] text-slate-600 font-medium">
                        <li className="flex items-center gap-1.5">
                          <Check className="w-3 h-3 text-emerald-500" /> Basic ledger entries
                        </li>
                        <li className="flex items-center gap-1.5">
                          <Check className="w-3 h-3 text-emerald-500" /> Local database backup
                        </li>
                        <li className="flex items-center gap-1.5 text-slate-300">
                          ✕ Automated Tax Matrix
                        </li>
                        <li className="flex items-center gap-1.5 text-slate-300">
                          ✕ Burn Runway Score
                        </li>
                      </ul>
                    </div>
                    <button
                      onClick={() => handleUpgradePlan('starter')}
                      className={`w-full py-2 rounded-xl text-[10px] font-black mt-5 transition-all cursor-pointer ${
                        selectedPlan === 'starter'
                          ? 'bg-purple-100 text-purple-700 cursor-default font-extrabold border border-purple-200'
                          : 'bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {selectedPlan === 'starter' ? 'Current Plan' : 'Downgrade'}
                    </button>
                  </div>

                  {/* Growth Tier */}
                  <div className={`p-4 rounded-2xl border transition-all flex flex-col justify-between relative overflow-hidden ${
                    selectedPlan === 'growth'
                      ? 'border-purple-500 bg-purple-50/40 shadow-md'
                      : 'border-slate-100 bg-white hover:border-slate-200'
                  }`}>
                    {/* Recommended badge */}
                    <div className="absolute right-0 top-0 bg-purple-600 text-white font-black text-[8px] tracking-wider uppercase px-2.5 py-1 rounded-bl-xl">
                      POPULAR
                    </div>
                    <div>
                      <div className="flex justify-between items-start">
                        <span className="text-[10px] font-bold text-purple-700 uppercase tracking-widest">Growth</span>
                        {selectedPlan === 'growth' && (
                          <span className="bg-purple-600 text-white text-[8px] font-black px-1.5 py-0.5 rounded-md">Active</span>
                        )}
                      </div>
                      <h4 className="text-xl font-extrabold text-slate-800 tracking-tight mt-2">$19 <span className="text-[10px] text-slate-400 font-semibold">/mo</span></h4>
                      <p className="text-[9px] text-slate-400 mt-1">Excellent for active freelancers & side-hustles</p>
                      
                      <ul className="mt-4 space-y-2 text-[10px] text-slate-600 font-medium">
                        <li className="flex items-center gap-1.5">
                          <Check className="w-3 h-3 text-emerald-500" /> Automated Tax Matrix
                        </li>
                        <li className="flex items-center gap-1.5">
                          <Check className="w-3 h-3 text-emerald-500" /> Burn Runway Score
                        </li>
                        <li className="flex items-center gap-1.5">
                          <Check className="w-3 h-3 text-emerald-500" /> Neon Cloud sync
                        </li>
                        <li className="flex items-center gap-1.5 text-slate-300">
                          ✕ Dedicated tax exports
                        </li>
                      </ul>
                    </div>
                    <button
                      onClick={() => handleUpgradePlan('growth')}
                      className={`w-full py-2 rounded-xl text-[10px] font-black mt-5 transition-all cursor-pointer ${
                        selectedPlan === 'growth'
                          ? 'bg-purple-600 text-white cursor-default border border-purple-600 shadow-sm'
                          : 'bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {selectedPlan === 'growth' ? 'Current Plan' : 'Select Plan'}
                    </button>
                  </div>

                  {/* Enterprise Tier */}
                  <div className={`p-4 rounded-2xl border transition-all flex flex-col justify-between ${
                    selectedPlan === 'enterprise'
                      ? 'border-purple-300 bg-purple-50/20'
                      : 'border-slate-100 bg-white hover:border-slate-200'
                  }`}>
                    <div>
                      <div className="flex justify-between items-start">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Enterprise</span>
                        {selectedPlan === 'enterprise' && (
                          <span className="bg-purple-100 text-purple-700 text-[8px] font-black px-1.5 py-0.5 rounded-md">Active</span>
                        )}
                      </div>
                      <h4 className="text-xl font-extrabold text-slate-800 tracking-tight mt-2">$49 <span className="text-[10px] text-slate-400 font-semibold">/mo</span></h4>
                      <p className="text-[9px] text-slate-400 mt-1">Premium suite for small businesses & teams</p>
                      
                      <ul className="mt-4 space-y-2 text-[10px] text-slate-600 font-medium">
                        <li className="flex items-center gap-1.5">
                          <Check className="w-3 h-3 text-emerald-500" /> Dedicated tax exports
                        </li>
                        <li className="flex items-center gap-1.5">
                          <Check className="w-3 h-3 text-emerald-500" /> Unlimited team members
                        </li>
                        <li className="flex items-center gap-1.5">
                          <Check className="w-3 h-3 text-emerald-500" /> Priority 24/7 support
                        </li>
                        <li className="flex items-center gap-1.5">
                          <Check className="w-3 h-3 text-emerald-500" /> Auto auditing logs
                        </li>
                      </ul>
                    </div>
                    <button
                      onClick={() => handleUpgradePlan('enterprise')}
                      className={`w-full py-2 rounded-xl text-[10px] font-black mt-5 transition-all cursor-pointer ${
                        selectedPlan === 'enterprise'
                          ? 'bg-purple-100 text-purple-700 cursor-default font-extrabold border border-purple-200'
                          : 'bg-purple-600 text-white hover:bg-purple-700 shadow-sm border border-transparent'
                      }`}
                    >
                      {selectedPlan === 'enterprise' ? 'Current Plan' : 'Upgrade'}
                    </button>
                  </div>
                </div>
              </Card>

              {/* Card B: Payment Form */}
              <Card
                variant="glass"
                title="Business Billing Method"
                subtitle="Manage active credit cards and corporate payment details"
                hoverable={false}
              >
                {!isEditingPayment ? (
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-6 mt-2 p-4 bg-gradient-to-r from-purple-900 to-indigo-950 text-white rounded-2xl relative overflow-hidden shadow-md">
                    {/* Background glows */}
                    <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-32 h-32 bg-purple-500/10 rounded-full blur-2xl pointer-events-none" />
                    
                    <div className="space-y-2 relative z-10 flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20">
                        <CreditCard className="w-6 h-6 text-purple-200" />
                      </div>
                      <div>
                        <p className="text-[10px] uppercase font-bold text-purple-200 tracking-wider">Credit Card Registered</p>
                        <h4 className="text-sm font-black tracking-widest mt-1">•••• •••• •••• {cardNumber.slice(-4)}</h4>
                        <p className="text-[9px] text-purple-300 font-medium">Expires {cardExpiry} · {cardHolder}</p>
                      </div>
                    </div>

                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={triggerEditPayment}
                      className="bg-white/10 hover:bg-white/20 border-white/15 text-white font-extrabold text-[10px] shrink-0"
                    >
                      Update Card
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleSavePayment} className="space-y-4 pt-2">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Cardholder Name</label>
                        <input
                          type="text"
                          required
                          value={tempCardHolder}
                          onChange={(e) => setTempCardHolder(e.target.value)}
                          placeholder="e.g. Acme Corporation"
                          className="w-full bg-purple-50/30 border border-purple-200/50 rounded-xl py-2.5 px-4 text-xs font-semibold text-slate-700 focus:outline-none focus:border-purple-400 focus:bg-white transition-all"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Card Number</label>
                        <input
                          type="text"
                          required
                          value={tempCardNumber}
                          onChange={handleCardNumberChange}
                          placeholder="4111 2222 3333 4444"
                          className="w-full bg-purple-50/30 border border-purple-200/50 rounded-xl py-2.5 px-4 text-xs font-semibold text-slate-700 focus:outline-none focus:border-purple-400 focus:bg-white transition-all"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Expiry Date (MM/YY)</label>
                        <input
                          type="text"
                          required
                          value={tempExpiry}
                          onChange={handleExpiryChange}
                          placeholder="12/28"
                          className="w-full bg-purple-50/30 border border-purple-200/50 rounded-xl py-2.5 px-4 text-xs font-semibold text-slate-700 focus:outline-none focus:border-purple-400 focus:bg-white transition-all"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">CVC Security Code</label>
                        <input
                          type="password"
                          required
                          value={tempCvc}
                          onChange={handleCvcChange}
                          maxLength={3}
                          placeholder="•••"
                          className="w-full bg-purple-50/30 border border-purple-200/50 rounded-xl py-2.5 px-4 text-xs font-semibold text-slate-700 focus:outline-none focus:border-purple-400 focus:bg-white transition-all"
                        />
                      </div>
                    </div>

                    <div className="flex gap-3 justify-end pt-2">
                      <Button variant="secondary" size="sm" type="button" onClick={() => setIsEditingPayment(false)}>
                        Cancel
                      </Button>
                      <Button variant="primary" size="sm" type="submit">
                        Save Card Details
                      </Button>
                    </div>
                  </form>
                )}
              </Card>

              {/* Card C: Corporate Invoice history list */}
              <Card
                variant="glass"
                title="Billing Invoice Ledger"
                subtitle="Historical listing of automated receipts and active invoices"
                hoverable={false}
              >
                <div className="overflow-x-auto mt-2 border border-slate-100 rounded-xl">
                  <table className="w-full text-left border-collapse text-xs font-semibold text-slate-600">
                    <thead>
                      <tr className="border-b border-slate-100 bg-slate-50 text-slate-400">
                        <th className="p-3 font-bold uppercase tracking-wider">Invoice ID</th>
                        <th className="p-3 font-bold uppercase tracking-wider">Billing Date</th>
                        <th className="p-3 font-bold uppercase tracking-wider">Purchased Plan</th>
                        <th className="p-3 font-bold uppercase tracking-wider">Amount</th>
                        <th className="p-3 font-bold uppercase tracking-wider">Status</th>
                        <th className="p-3 font-bold uppercase tracking-wider text-center">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {mockInvoices.map((inv) => (
                        <tr key={inv.id} className="hover:bg-slate-50/40 transition-colors">
                          <td className="p-3 font-bold text-slate-700">{inv.id}</td>
                          <td className="p-3 text-slate-400 font-medium">{inv.date}</td>
                          <td className="p-3 text-slate-700 font-bold">{inv.plan}</td>
                          <td className="p-3 text-slate-800 font-extrabold">{inv.amount}</td>
                          <td className="p-3">
                            <span className="bg-emerald-50 text-emerald-600 border border-emerald-100/50 px-2 py-0.5 rounded-md text-[9px] font-black">
                              {inv.status}
                            </span>
                          </td>
                          <td className="p-3 text-center">
                            <button
                              onClick={() => handleDownloadInvoice(inv.id, inv.date, inv.amount)}
                              className="text-purple-600 hover:text-purple-700 hover:underline flex items-center justify-center gap-1 mx-auto cursor-pointer"
                              title="Download PDF Invoice"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              <span className="text-[10px] font-bold">Download</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Settings;
