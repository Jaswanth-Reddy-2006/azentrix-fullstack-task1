export type TransactionType = 'income' | 'expense';

export type TransactionCategory = string;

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
  createdAt: Date;
  updatedAt: Date;
}
