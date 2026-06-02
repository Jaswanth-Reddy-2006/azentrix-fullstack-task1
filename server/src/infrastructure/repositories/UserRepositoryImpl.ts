import crypto from 'crypto';
import type { IUserRepository } from '../../domain/repositories/IUserRepository.js';
import type { User } from '../../domain/entities/User.js';
import { UserModel } from '../database/schemas/User.js';
import { isPostgresActive, getPgPool } from '../database/db.js';

export class UserRepositoryImpl implements IUserRepository {
  private mapDocToEntity(userDoc: any): User {
    const user = userDoc.toObject();
    user.id = user._id.toString();
    delete user._id;
    delete user.__v;
    return user as User;
  }

  private mapRowToEntity(row: any): User {
    return {
      id: row.id,
      name: row.name,
      email: row.email,
      password: row.password,
      isEmailVerified: row.is_email_verified,
      emailVerificationToken: row.email_verification_token,
      resetPasswordToken: row.reset_password_token,
      resetPasswordExpire: row.reset_password_expire ? Number(row.reset_password_expire) : undefined,
      isTwoFactorEnabled: row.is_two_factor_enabled,
      twoFactorSecret: row.two_factor_secret,
      avatar: row.avatar,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  async findById(id: string): Promise<User | null> {
    if (isPostgresActive()) {
      const pool = getPgPool();
      const res = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
      return res.rows[0] ? this.mapRowToEntity(res.rows[0]) : null;
    }

    const userDoc = await UserModel.findById(id).select('+password +twoFactorSecret');
    return userDoc ? this.mapDocToEntity(userDoc) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    if (isPostgresActive()) {
      const pool = getPgPool();
      const res = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
      return res.rows[0] ? this.mapRowToEntity(res.rows[0]) : null;
    }

    const userDoc = await UserModel.findOne({ email }).select('+password +twoFactorSecret');
    return userDoc ? this.mapDocToEntity(userDoc) : null;
  }

  async findByVerificationToken(token: string): Promise<User | null> {
    if (isPostgresActive()) {
      const pool = getPgPool();
      const res = await pool.query('SELECT * FROM users WHERE email_verification_token = $1', [token]);
      return res.rows[0] ? this.mapRowToEntity(res.rows[0]) : null;
    }

    const userDoc = await UserModel.findOne({ emailVerificationToken: token }).select('+password +twoFactorSecret');
    return userDoc ? this.mapDocToEntity(userDoc) : null;
  }

  async findByResetToken(token: string): Promise<User | null> {
    if (isPostgresActive()) {
      const pool = getPgPool();
      const res = await pool.query(
        'SELECT * FROM users WHERE reset_password_token = $1 AND reset_password_expire > $2',
        [token, Date.now()]
      );
      return res.rows[0] ? this.mapRowToEntity(res.rows[0]) : null;
    }

    const userDoc = await UserModel.findOne({
      resetPasswordToken: token,
      resetPasswordExpire: { $gt: Date.now() },
    }).select('+password +twoFactorSecret');
    return userDoc ? this.mapDocToEntity(userDoc) : null;
  }

  async create(user: Omit<User, 'id' | 'createdAt' | 'updatedAt' | 'isEmailVerified' | 'isTwoFactorEnabled'>): Promise<User> {
    if (isPostgresActive()) {
      const pool = getPgPool();
      const id = crypto.randomUUID();
      const res = await pool.query(
        `INSERT INTO users (id, name, email, password, avatar, email_verification_token)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING *`,
        [
          id,
          user.name,
          user.email,
          user.password,
          user.avatar || '',
          (user as any).emailVerificationToken || null
        ]
      );
      return this.mapRowToEntity(res.rows[0]);
    }

    const userDoc = await UserModel.create(user);
    return this.mapDocToEntity(userDoc);
  }

  async update(id: string, user: Partial<User>): Promise<User | null> {
    if (isPostgresActive()) {
      const pool = getPgPool();
      const keyMapping: { [key: string]: string } = {
        name: 'name',
        email: 'email',
        password: 'password',
        isEmailVerified: 'is_email_verified',
        emailVerificationToken: 'email_verification_token',
        resetPasswordToken: 'reset_password_token',
        resetPasswordExpire: 'reset_password_expire',
        isTwoFactorEnabled: 'is_two_factor_enabled',
        twoFactorSecret: 'two_factor_secret',
        avatar: 'avatar',
      };

      const fields: string[] = [];
      const values: any[] = [];
      let index = 1;

      for (const [key, val] of Object.entries(user)) {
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
        `UPDATE users SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = $${index} RETURNING *`,
        values
      );
      return res.rows[0] ? this.mapRowToEntity(res.rows[0]) : null;
    }

    const userDoc = await UserModel.findByIdAndUpdate(id, user, { new: true, runValidators: true }).select('+password +twoFactorSecret');
    return userDoc ? this.mapDocToEntity(userDoc) : null;
  }

  async delete(id: string): Promise<boolean> {
    if (isPostgresActive()) {
      const pool = getPgPool();
      const res = await pool.query('DELETE FROM users WHERE id = $1', [id]);
      return (res.rowCount ?? 0) > 0;
    }

    const result = await UserModel.findByIdAndDelete(id);
    return result !== null;
  }
}
export default UserRepositoryImpl;
