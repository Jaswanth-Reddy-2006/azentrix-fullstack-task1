export type TransactionType = 'income' | 'expense';

export type TransactionCategory =
  | 'Salary'
  | 'Freelancing'
  | 'Business'
  | 'Investments'
  | 'Gifts'
  | 'Food'
  | 'Transportation'
  | 'Shopping'
  | 'Entertainment'
  | 'Education'
  | 'Health'
  | 'Bills'
  | 'Travel'
  | 'Other';

export interface Transaction {
  id: string;
  userId: string;
  title: string;
  amount: number;
  type: TransactionType;
  category: TransactionCategory;
  date: string;
  notes?: string;
  isTaxDeductible?: boolean;
  createdAt: string;
  updatedAt: string;
}
