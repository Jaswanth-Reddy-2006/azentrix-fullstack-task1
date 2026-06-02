import type { Response, NextFunction } from 'express';
import { TransactionRepositoryImpl } from '../../infrastructure/repositories/TransactionRepositoryImpl.js';
import { AppError } from '../../domain/errors/AppError.js';
import type { AuthenticatedRequest } from '../middleware/auth.js';

const transactionRepository = new TransactionRepositoryImpl();

export class TransactionController {
  /**
   * Create a new transaction
   */
  async create(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return next(new AppError('Not authorized', 401));
      }

      const { title, amount, type, category, date, notes } = req.body;

      const transaction = await transactionRepository.create({
        userId,
        title,
        amount,
        type,
        category,
        date,
        notes: notes || '',
      });

      res.status(201).json({
        success: true,
        data: transaction,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get all transactions for the authenticated user (supports filters & pagination)
   */
  async getAll(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return next(new AppError('Not authorized', 401));
      }

      const { category, type, startDate, endDate, search, sortBy, page, limit } = req.query;

      const filters: any = {};
      if (category) filters.category = String(category);
      if (type) filters.type = String(type) as any;
      if (startDate) filters.startDate = String(startDate);
      if (endDate) filters.endDate = String(endDate);
      if (search) filters.search = String(search);
      if (sortBy) filters.sortBy = String(sortBy) as any;

      const limitNum = Number(limit) || 10;
      const pageNum = Number(page) || 1;
      const skip = (pageNum - 1) * limitNum;

      // Add limit and skip parameters for the query
      filters.limit = limitNum;
      filters.skip = skip;

      const transactions = await transactionRepository.findByUserId(userId, filters);
      const total = await transactionRepository.countByUserId(userId, filters);

      res.status(200).json({
        success: true,
        data: {
          transactions,
          total,
          page: pageNum,
          limit: limitNum,
          pages: Math.ceil(total / limitNum),
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get a single transaction by ID
   */
  async getById(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return next(new AppError('Not authorized', 401));
      }

      const id = req.params.id as string;

      const transaction = await transactionRepository.findById(id);
      if (!transaction || transaction.userId !== userId) {
        return next(new AppError('Transaction not found', 404));
      }

      res.status(200).json({
        success: true,
        data: transaction,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update a transaction by ID
   */
  async update(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return next(new AppError('Not authorized', 401));
      }

      const id = req.params.id as string;

      const transaction = await transactionRepository.findById(id);
      if (!transaction || transaction.userId !== userId) {
        return next(new AppError('Transaction not found', 404));
      }

      const updatedTransaction = await transactionRepository.update(id, req.body);

      res.status(200).json({
        success: true,
        data: updatedTransaction,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete a transaction by ID
   */
  async delete(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return next(new AppError('Not authorized', 401));
      }

      const id = req.params.id as string;

      const transaction = await transactionRepository.findById(id);
      if (!transaction || transaction.userId !== userId) {
        return next(new AppError('Transaction not found', 404));
      }

      const success = await transactionRepository.delete(id);
      if (!success) {
        return next(new AppError('Unable to delete transaction', 400));
      }

      res.status(200).json({
        success: true,
        message: 'Transaction deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Clear all transactions for the authenticated user
   */
  async clearAll(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return next(new AppError('Not authorized', 401));
      }

      await transactionRepository.clearAllByUserId(userId);

      res.status(200).json({
        success: true,
        message: 'All transaction records cleared successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get aggregated stats for the user dashboard
   */
  async getStats(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return next(new AppError('Not authorized', 401));
      }

      const { startDate, endDate } = req.query;

      // Default to past 30 days if range not specified
      let start = String(startDate);
      let end = String(endDate);

      if (!startDate || !endDate) {
        const today = new Date();
        const past30 = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        
        // Format as YYYY-MM-DD
        const formatDate = (d: Date) => d.toISOString().split('T')[0];
        
        if (!startDate) start = formatDate(past30);
        if (!endDate) end = formatDate(today);
      }

      const stats = await transactionRepository.getAggregatedStats(userId, start, end);

      res.status(200).json({
        success: true,
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Seed 15 sample transactions for the authenticated user
   */
  async seedTransactions(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return next(new AppError('Not authorized', 401));
      }

      const seedData = [];
      const months = ['2026-01', '2026-02', '2026-03', '2026-04', '2026-05'];

      for (const m of months) {
        // Inflows
        seedData.push({ title: 'Monthly Salary', amount: 5200, type: 'income' as const, category: 'Salary', date: `${m}-01`, notes: 'Company paycheck' });
        
        // Vary freelance/investments slightly by month
        if (m === '2026-01' || m === '2026-03' || m === '2026-05') {
          seedData.push({ title: 'Freelance UI/UX Project', amount: 1450, type: 'income' as const, category: 'Freelancing', date: `${m}-12`, notes: 'Client logo & wireframes' });
        }
        if (m === '2026-02' || m === '2026-04') {
          seedData.push({ title: 'Freelance Consulting', amount: 950, type: 'income' as const, category: 'Freelancing', date: `${m}-15`, notes: 'Strategy consulting hour' });
        }
        if (m === '2026-03' || m === '2026-05') {
          seedData.push({ title: 'Stock Portfolio Dividends', amount: 310, type: 'income' as const, category: 'Investments', date: `${m}-28`, notes: 'Quarterly dividends' });
        }
        if (m === '2026-04') {
          seedData.push({ title: 'Birthday Cash Gift', amount: 250, type: 'income' as const, category: 'Gifts', date: `${m}-18`, notes: 'From family' });
        }

        // Outflows (Fixed Bills)
        seedData.push({ title: 'Apartment Rental Rent', amount: 1350, type: 'expense' as const, category: 'Bills', date: `${m}-01`, notes: 'Monthly rent billing' });
        seedData.push({ title: 'Electricity Grid Bill', amount: 115, type: 'expense' as const, category: 'Bills', date: `${m}-05`, notes: 'Utility power charge' });
        seedData.push({ title: 'Gigabit Fiber Internet', amount: 65, type: 'expense' as const, category: 'Bills', date: `${m}-08`, notes: 'ISP monthly fee' });
        
        // Outflows (Subscriptions)
        seedData.push({ title: 'Netflix 4K Premium', amount: 16, type: 'expense' as const, category: 'Entertainment', date: `${m}-01`, notes: 'Streaming plan' });
        seedData.push({ title: 'Spotify Premium Family', amount: 11, type: 'expense' as const, category: 'Entertainment', date: `${m}-02`, notes: 'Music streaming' });
        seedData.push({ title: 'Premium Health Club Gym', amount: 55, type: 'expense' as const, category: 'Health', date: `${m}-01`, notes: 'Membership renewal' });

        // Outflows (Weekly Groceries)
        seedData.push({ title: 'Whole Foods Market', amount: 185, type: 'expense' as const, category: 'Food', date: `${m}-03`, notes: 'Weekly kitchen restocking' });
        seedData.push({ title: 'Trader Joe\'s Grocery', amount: 142, type: 'expense' as const, category: 'Food', date: `${m}-10`, notes: 'Mid-month ingredients' });
        seedData.push({ title: 'Supermarket Bulk Store', amount: 210, type: 'expense' as const, category: 'Food', date: `${m}-17`, notes: 'Weekly groceries run' });
        seedData.push({ title: 'Local Farmers Market', amount: 95, type: 'expense' as const, category: 'Food', date: `${m}-24`, notes: 'Organic greens & fruits' });

        // Outflows (Transportation)
        seedData.push({ title: 'Uber Commute Trip', amount: 35, type: 'expense' as const, category: 'Transportation', date: `${m}-06`, notes: 'Ride to office' });
        seedData.push({ title: 'Gas Station Refuel', amount: 75, type: 'expense' as const, category: 'Transportation', date: `${m}-13`, notes: 'Car tank fill' });
        seedData.push({ title: 'Uber Ride Dinner', amount: 28, type: 'expense' as const, category: 'Transportation', date: `${m}-20`, notes: 'Weekend outing travel' });
        seedData.push({ title: 'Metro Transit Card Pass', amount: 45, type: 'expense' as const, category: 'Transportation', date: `${m}-27`, notes: 'Subway monthly pass reload' });

        // Outflows (Dining Out & Cafes)
        seedData.push({ title: 'Artisanal Cafe Latte', amount: 22, type: 'expense' as const, category: 'Food', date: `${m}-04`, notes: 'Espresso & cookies' });
        seedData.push({ title: 'Italian Bistro Dinner', amount: 125, type: 'expense' as const, category: 'Food', date: `${m}-12`, notes: 'Dining out with colleagues' });
        seedData.push({ title: 'Japanese Ramen Bowl', amount: 48, type: 'expense' as const, category: 'Food', date: `${m}-18`, notes: 'Lunch break' });
        seedData.push({ title: 'Weekend Cafe Brunch', amount: 62, type: 'expense' as const, category: 'Food', date: `${m}-26`, notes: 'Avocado toast & juice' });

        // Outflows (Shopping)
        seedData.push({ title: 'Fashion Boutique Apparel', amount: 195, type: 'expense' as const, category: 'Shopping', date: `${m}-14`, notes: 'Spring wardrobe refresh' });
        if (m === '2026-03' || m === '2026-05') {
          seedData.push({ title: 'Electronics Outlet Gadgets', amount: 380, type: 'expense' as const, category: 'Shopping', date: `${m}-22`, notes: 'Noise-cancelling headphones' });
        }

        // Outflows (Education)
        seedData.push({ title: 'Online Learning Platform', amount: 89, type: 'expense' as const, category: 'Education', date: `${m}-19`, notes: 'Technical specialization course' });

        // Special Travel events (to generate awesome variance)
        if (m === '2026-02') {
          seedData.push({ title: 'Airlines Flight Tickets', amount: 420, type: 'expense' as const, category: 'Travel', date: `${m}-21`, notes: 'Weekend flight get-away' });
          seedData.push({ title: 'Hotel Reservation Resort', amount: 350, type: 'expense' as const, category: 'Travel', date: `${m}-23`, notes: '2 nights hotel stay' });
        }
        if (m === '2026-05') {
          seedData.push({ title: 'Mountain Cabin Rental', amount: 280, type: 'expense' as const, category: 'Travel', date: `${m}-09`, notes: 'Hiking weekend stay' });
        }
      }

      const created = await Promise.all(
        seedData.map((t) => transactionRepository.create({ ...t, userId }))
      );

      res.status(201).json({
        success: true,
        message: `${created.length} sample transactions created`,
        data: created,
      });
    } catch (error) {
      next(error);
    }
  }
}

export default TransactionController;
