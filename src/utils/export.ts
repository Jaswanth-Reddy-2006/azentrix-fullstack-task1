import type { Transaction } from '../domain/models/transaction.model';

/**
 * Converts an array of Transaction entities to a CSV string.
 * Automatically wraps values in double-quotes and escapes internal quotes.
 */
export const convertToCSV = (transactions: Transaction[]): string => {
  const headers = ['Title', 'Type', 'Amount', 'Category', 'Date', 'Notes', 'Created At'];
  
  const rows = transactions.map((tx) => [
    tx.title,
    tx.type,
    tx.amount.toString(),
    tx.category,
    tx.date,
    tx.notes || '',
    tx.createdAt,
  ]);

  const escapeCSVValue = (val: string) => {
    const clean = val.replace(/"/g, '""');
    return `"${clean}"`;
  };

  const csvContent = [
    headers.map(escapeCSVValue).join(','),
    ...rows.map((row) => row.map(escapeCSVValue).join(',')),
  ].join('\n');

  return csvContent;
};

/**
 * Downloads a text string as a file in the user's browser.
 */
export const downloadFile = (content: string, filename: string, mimeType: string): void => {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

/**
 * Converts a list of transaction objects into a CSV download.
 */
export const exportToCSV = (transactions: Transaction[], filename = 'transactions-report.csv'): void => {
  const csvStr = convertToCSV(transactions);
  downloadFile(csvStr, filename, 'text/csv;charset=utf-8;');
};

/**
 * Utility to format currencies cleanly on client views.
 */
export const formatCurrency = (val: number, symbol?: string): string => {
  const currencySymbol = symbol || (typeof window !== 'undefined' ? (() => {
    try {
      const prefs = localStorage.getItem('budgetflow_preferences');
      if (prefs) return JSON.parse(prefs).currency || '$';
    } catch (_) {}
    return '$';
  })() : '$');

  const mapping: Record<string, { code: string; locale: string }> = {
    '$': { code: 'USD', locale: 'en-US' },
    '€': { code: 'EUR', locale: 'de-DE' },
    '£': { code: 'GBP', locale: 'en-GB' },
    '₹': { code: 'INR', locale: 'en-IN' },
    '¥': { code: 'JPY', locale: 'ja-JP' },
    '₪': { code: 'ILS', locale: 'he-IL' },
  };

  const map = mapping[currencySymbol];
  if (map) {
    return new Intl.NumberFormat(map.locale, {
      style: 'currency',
      currency: map.code,
    }).format(val);
  }

  return `${currencySymbol}${val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};
export default exportToCSV;
