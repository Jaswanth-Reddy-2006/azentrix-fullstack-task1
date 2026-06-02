import { z } from 'zod';

export const createTransactionSchema = z.object({
  body: z.object({
    title: z.string().min(1, 'Title is required').max(100, 'Title cannot exceed 100 characters'),
    amount: z.number().positive('Amount must be greater than zero'),
    type: z.enum(['income', 'expense']),
    category: z.string().min(1, 'Category is required').max(50, 'Category name too long'),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
    notes: z.string().max(500, 'Notes cannot exceed 500 characters').optional(),
    isTaxDeductible: z.boolean().optional(),
  }),
});

export const updateTransactionSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'Transaction ID parameter is required'),
  }),
  body: z.object({
    title: z.string().min(1, 'Title is required').max(100, 'Title cannot exceed 100 characters').optional(),
    amount: z.number().positive('Amount must be greater than zero').optional(),
    type: z.enum(['income', 'expense']).optional(),
    category: z.string().min(1, 'Category is required').max(50, 'Category name too long').optional(),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format').optional(),
    notes: z.string().max(500, 'Notes cannot exceed 500 characters').optional(),
    isTaxDeductible: z.boolean().optional(),
  }),
});

export const transactionIdSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'Transaction ID parameter is required'),
  }),
});
