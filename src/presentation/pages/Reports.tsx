import React, { useState } from 'react';
import {
  FileText,
  Calendar,
  Download,
  Printer,
  TrendingUp,
  TrendingDown,
  Percent,
  Layers,
  Search,
} from 'lucide-react';
import { useTransactions, useTransactionStats } from '../../application/queries/useTransactionQueries';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { exportToCSV, formatCurrency } from '../../utils/export';
import { useToastStore } from '../../application/store/toastStore';

export const Reports: React.FC = () => {
  const { showToast } = useToastStore();
  const todayStr = new Date().toISOString().split('T')[0];
  const past30Str = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  // Filters
  const [startDate, setStartDate] = useState(past30Str);
  const [endDate, setEndDate] = useState(todayStr);
  const [category, setCategory] = useState('all');
  const [type, setType] = useState<'all' | 'income' | 'expense'>('all');

  // Build filters for queries
  const filters: any = {
    page: 1,
    limit: 100, // Fetch up to 100 items for compiling the reports table
    sortBy: 'latest',
    startDate,
    endDate,
  };
  if (category !== 'all') filters.category = category;
  if (type !== 'all') filters.type = type;

  // React Query queries
  const { data: stats, isLoading: isStatsLoading } = useTransactionStats(startDate, endDate);
  const { data: txData, isLoading: isTxLoading } = useTransactions(filters);

  const transactions = txData?.transactions || [];
  const totalIncome = stats?.totalIncome || 0;
  const totalExpenses = stats?.totalExpenses || 0;
  const netBalance = totalIncome - totalExpenses;
  const savingsRate = totalIncome > 0 ? Math.round((netBalance / totalIncome) * 100) : 0;

  const handleExportCSV = () => {
    if (transactions.length === 0) {
      showToast('No transaction data to export.', 'info');
      return;
    }
    exportToCSV(transactions, `budgetflow-report-${startDate}-to-${endDate}.csv`);
    showToast('CSV report generated and downloaded.', 'success');
  };

  const handlePrint = () => {
    window.print();
  };

  const categories = [
    'Salary',
    'Freelancing',
    'Business',
    'Investments',
    'Gifts',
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

  return (
    <div className="space-y-6">
      {/* CSS @media print style tag for custom layout overrides when generating PDF */}
      <style>{`
        @media print {
          body {
            background-color: white !important;
            color: black !important;
            font-size: 10pt !important;
          }
          header, aside, nav, .no-print, button, select, input {
            display: none !important;
          }
          .print-full-width {
            width: 100% !important;
            max-width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            box-shadow: none !important;
            border: none !important;
            background: transparent !important;
          }
          table {
            border-collapse: collapse !important;
            width: 100% !important;
          }
          th, td {
            border: 1px solid #cbd5e1 !important;
            padding: 6px !important;
          }
          tr {
            page-break-inside: avoid !important;
          }
        }
      `}</style>

      {/* 1. Header & Actions Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <h1 className="text-xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-600" /> Ledger Audits & Reports
          </h1>
          <p className="text-xs text-slate-400 mt-1">Compile comprehensive transaction sheets and export to CSV or PDF.</p>
        </div>
        <div className="flex gap-2.5">
          <Button
            variant="secondary"
            leftIcon={<Download className="w-4 h-4" />}
            onClick={handleExportCSV}
            className="cursor-pointer"
          >
            Export CSV
          </Button>
          <Button
            variant="primary"
            leftIcon={<Printer className="w-4 h-4" />}
            onClick={handlePrint}
            className="shadow-lg shadow-blue-500/10 cursor-pointer"
          >
            Print PDF
          </Button>
        </div>
      </div>

      {/* 2. Selection Parameters Form Panel */}
      <Card variant="flat" padding="md" className="border-slate-100 shadow-sm no-print">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Start Date */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" /> Start Date
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 focus:outline-none focus:border-blue-500 rounded-2xl p-3 text-xs font-semibold text-slate-700 cursor-pointer"
            />
          </div>

          {/* End Date */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" /> End Date
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 focus:outline-none focus:border-blue-500 rounded-2xl p-3 text-xs font-semibold text-slate-700 cursor-pointer"
            />
          </div>

          {/* Category */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" /> Category Filter
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 focus:outline-none focus:border-blue-500 rounded-2xl p-3 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Type */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Search className="w-3.5 h-3.5" /> Type Filter
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as any)}
              className="w-full bg-slate-50 border border-slate-200 focus:outline-none focus:border-blue-500 rounded-2xl p-3 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              <option value="all">All Types</option>
              <option value="income">Inflows Only</option>
              <option value="expense">Outflows Only</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Printable Sheet Wrapper */}
      <div className="print-full-width space-y-6">
        {/* Print Header (Only visible on print layout) */}
        <div className="hidden print:block border-b-2 border-slate-900 pb-4 mb-6">
          <h1 className="text-xl font-bold tracking-tight text-slate-900">BudgetFlow Financial Statement</h1>
          <p className="text-xs text-slate-500 mt-1">
            Statement Period: {startDate} to {endDate}
          </p>
          <p className="text-[9px] text-slate-400 mt-0.5">Generated dynamically on {new Date().toLocaleDateString()}</p>
        </div>

        {isStatsLoading || isTxLoading ? (
          <div className="py-20 text-center text-xs font-bold text-slate-400 flex flex-col items-center gap-3">
            <div className="w-8 h-8 rounded-full border-2 border-slate-200 border-t-blue-600 animate-spin" />
            Compiling statement columns...
          </div>
        ) : (
          <>
            {/* 3. Summary Indices */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <Card variant="glass" padding="sm" className="border-slate-100/50 shadow-sm print:border-slate-200">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Inflows</span>
                <p className="text-sm font-extrabold text-slate-800 mt-1 flex items-center gap-1">
                  <TrendingUp className="w-4 h-4 text-emerald-500 shrink-0" /> {formatCurrency(totalIncome)}
                </p>
              </Card>

              <Card variant="glass" padding="sm" className="border-slate-100/50 shadow-sm print:border-slate-200">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Outflows</span>
                <p className="text-sm font-extrabold text-slate-800 mt-1 flex items-center gap-1">
                  <TrendingDown className="w-4 h-4 text-rose-500 shrink-0" /> {formatCurrency(totalExpenses)}
                </p>
              </Card>

              <Card variant="glass" padding="sm" className="border-slate-100/50 shadow-sm print:border-slate-200">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Net Statement Balance</span>
                <p className={`text-sm font-extrabold mt-1 ${netBalance >= 0 ? 'text-slate-800' : 'text-rose-600'}`}>
                  {formatCurrency(netBalance)}
                </p>
              </Card>

              <Card variant="glass" padding="sm" className="border-slate-100/50 shadow-sm print:border-slate-200">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Savings Rate</span>
                <p className="text-sm font-extrabold text-slate-800 mt-1 flex items-center gap-1">
                  <Percent className="w-4 h-4 text-indigo-500 shrink-0" /> {savingsRate}%
                </p>
              </Card>
            </div>

            {/* 4. Detailed statement table */}
            <Card variant="flat" className="border-slate-100 shadow-sm overflow-hidden" padding="none">
              {transactions.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs font-semibold">
                    <thead>
                      <tr className="border-b border-slate-100 text-slate-400 bg-slate-50/50 print:bg-slate-100/50">
                        <th className="p-4 font-bold uppercase tracking-wider">Date</th>
                        <th className="p-4 font-bold uppercase tracking-wider">Title</th>
                        <th className="p-4 font-bold uppercase tracking-wider">Category</th>
                        <th className="p-4 font-bold uppercase tracking-wider">Type</th>
                        <th className="p-4 font-bold uppercase tracking-wider">Notes</th>
                        <th className="p-4 font-bold uppercase tracking-wider text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {transactions.map((tx) => (
                        <tr key={tx.id} className="border-b border-slate-100 hover:bg-slate-50/20 transition-colors">
                          <td className="p-4 text-slate-400">{tx.date}</td>
                          <td className="p-4 text-slate-800 font-bold max-w-xs truncate">{tx.title}</td>
                          <td className="p-4">
                            <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full text-[10px] print:bg-transparent print:border print:border-slate-200">
                              {tx.category}
                            </span>
                          </td>
                          <td className="p-4">
                            <span className={tx.type === 'income' ? 'text-emerald-600' : 'text-slate-500'}>
                              {tx.type === 'income' ? 'Inflow' : 'Outflow'}
                            </span>
                          </td>
                          <td className="p-4 text-slate-400 max-w-xs truncate">{tx.notes || '-'}</td>
                          <td className={`p-4 text-right font-black ${tx.type === 'income' ? 'text-emerald-600' : 'text-slate-800'}`}>
                            {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-16 text-slate-400 font-semibold">
                  No transaction records match the statement criteria.
                </div>
              )}
            </Card>
          </>
        )}
      </div>
    </div>
  );
};

export default Reports;
