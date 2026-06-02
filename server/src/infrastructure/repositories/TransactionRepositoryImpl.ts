import crypto from 'crypto';
import mongoose from 'mongoose';
import type { ITransactionRepository, TransactionFilters } from '../../domain/repositories/ITransactionRepository.js';
import type { Transaction } from '../../domain/entities/Transaction.js';
import { TransactionModel } from '../database/schemas/Transaction.js';
import { isPostgresActive, getPgPool } from '../database/db.js';

export class TransactionRepositoryImpl implements ITransactionRepository {
  private mapRowToEntity(row: any): Transaction {
    return {
      id: row.id,
      userId: row.user_id,
      title: row.title,
      amount: Number(row.amount),
      type: row.type as 'income' | 'expense',
      category: row.category,
      date: row.date,
      notes: row.notes || undefined,
      isTaxDeductible: row.is_tax_deductible,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  async findById(id: string): Promise<Transaction | null> {
    if (isPostgresActive()) {
      const pool = getPgPool();
      const res = await pool.query('SELECT * FROM transactions WHERE id = $1', [id]);
      return res.rows[0] ? this.mapRowToEntity(res.rows[0]) : null;
    }

    const doc = await TransactionModel.findById(id);
    return doc ? (doc.toJSON() as Transaction) : null;
  }

  private buildQuery(userId: string, filters: TransactionFilters) {
    const query: any = { userId: new mongoose.Types.ObjectId(userId) };

    if (filters.category) {
      query.category = filters.category;
    }

    if (filters.type) {
      query.type = filters.type;
    }

    if (filters.startDate || filters.endDate) {
      query.date = {};
      if (filters.startDate) {
        query.date.$gte = filters.startDate;
      }
      if (filters.endDate) {
        query.date.$lte = filters.endDate;
      }
    }

    if (filters.search) {
      query.$or = [
        { title: { $regex: filters.search, $options: 'i' } },
        { notes: { $regex: filters.search, $options: 'i' } },
      ];
    }

    return query;
  }

  async findByUserId(userId: string, filters: TransactionFilters): Promise<Transaction[]> {
    if (isPostgresActive()) {
      const pool = getPgPool();
      const conditions: string[] = ['user_id = $1'];
      const values: any[] = [userId];
      let index = 2;

      if (filters.category) {
        conditions.push(`category = $${index}`);
        values.push(filters.category);
        index++;
      }

      if (filters.type) {
        conditions.push(`type = $${index}`);
        values.push(filters.type);
        index++;
      }

      if (filters.startDate) {
        conditions.push(`date >= $${index}`);
        values.push(filters.startDate);
        index++;
      }

      if (filters.endDate) {
        conditions.push(`date <= $${index}`);
        values.push(filters.endDate);
        index++;
      }

      if (filters.search) {
        conditions.push(`(title ILIKE $${index} OR notes ILIKE $${index})`);
        values.push(`%${filters.search}%`);
        index++;
      }

      let queryStr = `SELECT * FROM transactions WHERE ${conditions.join(' AND ')}`;

      // Sorting
      let orderBy = 'ORDER BY date DESC, created_at DESC';
      if (filters.sortBy) {
        if (filters.sortBy === 'latest') {
          orderBy = 'ORDER BY date DESC, created_at DESC';
        } else if (filters.sortBy === 'oldest') {
          orderBy = 'ORDER BY date ASC, created_at ASC';
        } else if (filters.sortBy === 'highest') {
          orderBy = 'ORDER BY amount DESC';
        } else if (filters.sortBy === 'lowest') {
          orderBy = 'ORDER BY amount ASC';
        }
      }
      queryStr += ` ${orderBy}`;

      // Pagination
      if (filters.limit !== undefined) {
        queryStr += ` LIMIT $${index}`;
        values.push(filters.limit);
        index++;
      }

      if (filters.skip !== undefined) {
        queryStr += ` OFFSET $${index}`;
        values.push(filters.skip);
        index++;
      }

      const res = await pool.query(queryStr, values);
      return res.rows.map((row) => this.mapRowToEntity(row));
    }

    const query = this.buildQuery(userId, filters);
    let dbQuery = TransactionModel.find(query);

    // Sorting maps
    if (filters.sortBy) {
      if (filters.sortBy === 'latest') {
        dbQuery = dbQuery.sort({ date: -1, createdAt: -1 });
      } else if (filters.sortBy === 'oldest') {
        dbQuery = dbQuery.sort({ date: 1, createdAt: 1 });
      } else if (filters.sortBy === 'highest') {
        dbQuery = dbQuery.sort({ amount: -1 });
      } else if (filters.sortBy === 'lowest') {
        dbQuery = dbQuery.sort({ amount: 1 });
      }
    } else {
      dbQuery = dbQuery.sort({ date: -1, createdAt: -1 });
    }

    // Offset-based Pagination
    if (filters.skip !== undefined) {
      dbQuery = dbQuery.skip(filters.skip);
    }
    if (filters.limit !== undefined) {
      dbQuery = dbQuery.limit(filters.limit);
    }

    const docs = await dbQuery;
    return docs.map((doc: any) => doc.toJSON() as Transaction);
  }

  async countByUserId(userId: string, filters: Omit<TransactionFilters, 'limit' | 'skip' | 'sortBy'>): Promise<number> {
    if (isPostgresActive()) {
      const pool = getPgPool();
      const conditions: string[] = ['user_id = $1'];
      const values: any[] = [userId];
      let index = 2;

      if (filters.category) {
        conditions.push(`category = $${index}`);
        values.push(filters.category);
        index++;
      }

      if (filters.type) {
        conditions.push(`type = $${index}`);
        values.push(filters.type);
        index++;
      }

      if (filters.startDate) {
        conditions.push(`date >= $${index}`);
        values.push(filters.startDate);
        index++;
      }

      if (filters.endDate) {
        conditions.push(`date <= $${index}`);
        values.push(filters.endDate);
        index++;
      }

      if (filters.search) {
        conditions.push(`(title ILIKE $${index} OR notes ILIKE $${index})`);
        values.push(`%${filters.search}%`);
        index++;
      }

      const queryStr = `SELECT COUNT(*) FROM transactions WHERE ${conditions.join(' AND ')}`;
      const res = await pool.query(queryStr, values);
      return Number(res.rows[0].count);
    }

    const query = this.buildQuery(userId, filters);
    return await TransactionModel.countDocuments(query);
  }

  async create(transaction: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>): Promise<Transaction> {
    if (isPostgresActive()) {
      const pool = getPgPool();
      const id = crypto.randomUUID();
      const res = await pool.query(
        `INSERT INTO transactions (id, user_id, title, amount, type, category, date, notes, is_tax_deductible)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         RETURNING *`,
        [
          id,
          transaction.userId,
          transaction.title,
          transaction.amount,
          transaction.type,
          transaction.category,
          transaction.date,
          transaction.notes || null,
          transaction.isTaxDeductible || false,
        ]
      );
      return this.mapRowToEntity(res.rows[0]);
    }

    const doc = await TransactionModel.create({
      ...transaction,
      userId: new mongoose.Types.ObjectId(transaction.userId),
    });
    return doc.toJSON() as Transaction;
  }

  async update(id: string, transaction: Partial<Transaction>): Promise<Transaction | null> {
    if (isPostgresActive()) {
      const pool = getPgPool();
      const keyMapping: { [key: string]: string } = {
        title: 'title',
        amount: 'amount',
        type: 'type',
        category: 'category',
        date: 'date',
        notes: 'notes',
        isTaxDeductible: 'is_tax_deductible',
      };

      const fields: string[] = [];
      const values: any[] = [];
      let index = 1;

      for (const [key, val] of Object.entries(transaction)) {
        const columnName = keyMapping[key];
        if (columnName) {
          fields.push(`${columnName} = $${index}`);
          values.push(val === undefined ? null : val);
          index++;
        }
      }

      if (fields.length === 0) {
        return this.findById(id);
      }

      values.push(id);
      const res = await pool.query(
        `UPDATE transactions SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = $${index} RETURNING *`,
        values
      );
      return res.rows[0] ? this.mapRowToEntity(res.rows[0]) : null;
    }

    const updateData = { ...transaction };
    if (transaction.userId) {
      updateData.userId = new mongoose.Types.ObjectId(transaction.userId) as any;
    }
    const doc = await TransactionModel.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
    return doc ? (doc.toJSON() as Transaction) : null;
  }

  async delete(id: string): Promise<boolean> {
    if (isPostgresActive()) {
      const pool = getPgPool();
      const res = await pool.query('DELETE FROM transactions WHERE id = $1', [id]);
      return (res.rowCount ?? 0) > 0;
    }

    const result = await TransactionModel.findByIdAndDelete(id);
    return result !== null;
  }

  async clearAllByUserId(userId: string): Promise<boolean> {
    if (isPostgresActive()) {
      const pool = getPgPool();
      await pool.query('DELETE FROM transactions WHERE user_id = $1', [userId]);
      return true;
    }

    const result = await TransactionModel.deleteMany({ userId: new mongoose.Types.ObjectId(userId) });
    return result.acknowledged;
  }

  async getAggregatedStats(userId: string, startDate: string, endDate: string): Promise<{
    totalIncome: number;
    totalExpenses: number;
    categoryBreakdown: { category: string; amount: number; type: 'income' | 'expense' }[];
  }> {
    if (isPostgresActive()) {
      const pool = getPgPool();

      // Query totals
      const totalsRes = await pool.query(
        `SELECT type, SUM(amount) as total
         FROM transactions
         WHERE user_id = $1 AND date >= $2 AND date <= $3
         GROUP BY type`,
        [userId, startDate, endDate]
      );

      let totalIncome = 0;
      let totalExpenses = 0;

      totalsRes.rows.forEach((row) => {
        if (row.type === 'income') totalIncome = Number(row.total);
        if (row.type === 'expense') totalExpenses = Number(row.total);
      });

      // Query breakdown
      const breakdownRes = await pool.query(
        `SELECT category, SUM(amount) as amount, type
         FROM transactions
         WHERE user_id = $1 AND date >= $2 AND date <= $3
         GROUP BY category, type
         ORDER BY amount DESC`,
        [userId, startDate, endDate]
      );

      const categoryBreakdown = breakdownRes.rows.map((row) => ({
        category: row.category,
        amount: Number(row.amount),
        type: row.type as 'income' | 'expense',
      }));

      return {
        totalIncome,
        totalExpenses,
        categoryBreakdown,
      };
    }

    const matchQuery = {
      userId: new mongoose.Types.ObjectId(userId),
      date: { $gte: startDate, $lte: endDate },
    };

    // Aggregate query for sum totals
    const totals = await TransactionModel.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' },
        },
      },
    ]);

    let totalIncome = 0;
    let totalExpenses = 0;

    totals.forEach((t: any) => {
      if (t._id === 'income') totalIncome = t.total;
      if (t._id === 'expense') totalExpenses = t.total;
    });

    // Aggregate category distribution
    const breakdown = await TransactionModel.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: { category: '$category', type: '$type' },
          total: { $sum: '$amount' },
        },
      },
      {
        $project: {
          _id: 0,
          category: '$_id.category',
          type: '$_id.type',
          amount: '$total',
        },
      },
      { $sort: { amount: -1 } },
    ]);

    return {
      totalIncome,
      totalExpenses,
      categoryBreakdown: breakdown,
    };
  }
}
export default TransactionRepositoryImpl;
