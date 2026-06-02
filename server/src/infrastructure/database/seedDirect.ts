import crypto from 'crypto';
import pg from 'pg';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Resolve directory name
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load dotenv environment variables from the server directory
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

const { Pool } = pg;

const seedDirect = async () => {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    console.error('Error: DATABASE_URL environment variable is not defined.');
    process.exit(1);
  }

  console.log('[Seeder] Connecting to Neon PostgreSQL database...');
  const pool = new Pool({
    connectionString: databaseUrl,
    ssl: {
      rejectUnauthorized: false,
    },
  });

  const client = await pool.connect();

  try {
    console.log('[Seeder] Initializing database tables (if they do not exist)...');
    
    // Create users table
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(255) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        is_email_verified BOOLEAN DEFAULT FALSE,
        email_verification_token VARCHAR(255),
        reset_password_token VARCHAR(255),
        reset_password_expire BIGINT,
        is_two_factor_enabled BOOLEAN DEFAULT FALSE,
        two_factor_secret VARCHAR(255),
        avatar TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create transactions table
    await client.query(`
      CREATE TABLE IF NOT EXISTS transactions (
        id VARCHAR(255) PRIMARY KEY,
        user_id VARCHAR(255) REFERENCES users(id) ON DELETE CASCADE,
        title VARCHAR(255) NOT NULL,
        amount DOUBLE PRECISION NOT NULL,
        type VARCHAR(50) NOT NULL,
        category VARCHAR(255) NOT NULL,
        date VARCHAR(10) NOT NULL,
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    console.log('[Seeder] Creating default test account...');
    const defaultEmail = 'test@budgetflow.com';
    const defaultPassword = 'password123';
    const hashedPassword = await bcrypt.hash(defaultPassword, 10);
    const mockUserId = crypto.randomUUID();

    await client.query(
      `INSERT INTO users (id, name, email, password, is_email_verified)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (email) DO NOTHING`,
      [mockUserId, 'Test User', defaultEmail, hashedPassword, true]
    );

    // Retrieve final user ID
    const userRes = await client.query('SELECT id FROM users WHERE email = $1', [defaultEmail]);
    const finalUserId = userRes.rows[0].id;
    console.log(`[Seeder] Test user account ready (ID: ${finalUserId}).`);

    // Clear old transactions for this user
    console.log('[Seeder] Cleaning existing transactions for this user...');
    await client.query('DELETE FROM transactions WHERE user_id = $1', [finalUserId]);

    console.log('[Seeder] Procedurally generating 130+ transactions across 5 months...');
    const seedData = [];
    const months = ['2026-01', '2026-02', '2026-03', '2026-04', '2026-05'];

    for (const m of months) {
      // Inflows
      seedData.push({ title: 'Monthly Salary', amount: 5200, type: 'income', category: 'Salary', date: `${m}-01`, notes: 'Company paycheck' });
      
      // Vary freelance/investments slightly by month
      if (m === '2026-01' || m === '2026-03' || m === '2026-05') {
        seedData.push({ title: 'Freelance UI/UX Project', amount: 1450, type: 'income', category: 'Freelancing', date: `${m}-12`, notes: 'Client logo & wireframes' });
      }
      if (m === '2026-02' || m === '2026-04') {
        seedData.push({ title: 'Freelance Consulting', amount: 950, type: 'income', category: 'Freelancing', date: `${m}-15`, notes: 'Strategy consulting hour' });
      }
      if (m === '2026-03' || m === '2026-05') {
        seedData.push({ title: 'Stock Portfolio Dividends', amount: 310, type: 'income', category: 'Investments', date: `${m}-28`, notes: 'Quarterly dividends' });
      }
      if (m === '2026-04') {
        seedData.push({ title: 'Birthday Cash Gift', amount: 250, type: 'income', category: 'Gifts', date: `${m}-18`, notes: 'From family' });
      }

      // Outflows (Fixed Bills)
      seedData.push({ title: 'Apartment Rental Rent', amount: 1350, type: 'expense', category: 'Bills', date: `${m}-01`, notes: 'Monthly rent billing' });
      seedData.push({ title: 'Electricity Grid Bill', amount: 115, type: 'expense', category: 'Bills', date: `${m}-05`, notes: 'Utility power charge' });
      seedData.push({ title: 'Gigabit Fiber Internet', amount: 65, type: 'expense', category: 'Bills', date: `${m}-08`, notes: 'ISP monthly fee' });
      
      // Outflows (Subscriptions)
      seedData.push({ title: 'Netflix 4K Premium', amount: 16, type: 'expense', category: 'Entertainment', date: `${m}-01`, notes: 'Streaming plan' });
      seedData.push({ title: 'Spotify Premium Family', amount: 11, type: 'expense', category: 'Entertainment', date: `${m}-02`, notes: 'Music streaming' });
      seedData.push({ title: 'Premium Health Club Gym', amount: 55, type: 'expense', category: 'Health', date: `${m}-01`, notes: 'Membership renewal' });

      // Outflows (Weekly Groceries)
      seedData.push({ title: 'Whole Foods Market', amount: 185, type: 'expense', category: 'Food', date: `${m}-03`, notes: 'Weekly kitchen restocking' });
      seedData.push({ title: 'Trader Joe\'s Grocery', amount: 142, type: 'expense', category: 'Food', date: `${m}-10`, notes: 'Mid-month ingredients' });
      seedData.push({ title: 'Supermarket Bulk Store', amount: 210, type: 'expense', category: 'Food', date: `${m}-17`, notes: 'Weekly groceries run' });
      seedData.push({ title: 'Local Farmers Market', amount: 95, type: 'expense', category: 'Food', date: `${m}-24`, notes: 'Organic greens & fruits' });

      // Outflows (Transportation)
      seedData.push({ title: 'Uber Commute Trip', amount: 35, type: 'expense' as const, category: 'Transportation', date: `${m}-06`, notes: 'Ride to office' });
      seedData.push({ title: 'Gas Station Refuel', amount: 75, type: 'expense' as const, category: 'Transportation', date: `${m}-13`, notes: 'Car tank fill' });
      seedData.push({ title: 'Uber Ride Dinner', amount: 28, type: 'expense' as const, category: 'Transportation', date: `${m}-20`, notes: 'Weekend outing travel' });
      seedData.push({ title: 'Metro Transit Card Pass', amount: 45, type: 'expense' as const, category: 'Transportation', date: `${m}-27`, notes: 'Subway monthly pass reload' });

      // Outflows (Dining Out & Cafes)
      seedData.push({ title: 'Artisanal Cafe Latte', amount: 22, type: 'expense', category: 'Food', date: `${m}-04`, notes: 'Espresso & cookies' });
      seedData.push({ title: 'Italian Bistro Dinner', amount: 125, type: 'expense', category: 'Food', date: `${m}-12`, notes: 'Dining out with colleagues' });
      seedData.push({ title: 'Japanese Ramen Bowl', amount: 48, type: 'expense', category: 'Food', date: `${m}-18`, notes: 'Lunch break' });
      seedData.push({ title: 'Weekend Cafe Brunch', amount: 62, type: 'expense', category: 'Food', date: `${m}-26`, notes: 'Avocado toast & juice' });

      // Outflows (Shopping)
      seedData.push({ title: 'Fashion Boutique Apparel', amount: 195, type: 'expense', category: 'Shopping', date: `${m}-14`, notes: 'Spring wardrobe refresh' });
      if (m === '2026-03' || m === '2026-05') {
        seedData.push({ title: 'Electronics Outlet Gadgets', amount: 380, type: 'expense', category: 'Shopping', date: `${m}-22`, notes: 'Noise-cancelling headphones' });
      }

      // Outflows (Education)
      seedData.push({ title: 'Online Learning Platform', amount: 89, type: 'expense', category: 'Education', date: `${m}-19`, notes: 'Technical specialization course' });

      // Special Travel events (to generate awesome variance)
      if (m === '2026-02') {
        seedData.push({ title: 'Airlines Flight Tickets', amount: 420, type: 'expense', category: 'Travel', date: `${m}-21`, notes: 'Weekend flight get-away' });
        seedData.push({ title: 'Hotel Reservation Resort', amount: 350, type: 'expense', category: 'Travel', date: `${m}-23`, notes: '2 nights hotel stay' });
      }
      if (m === '2026-05') {
        seedData.push({ title: 'Mountain Cabin Rental', amount: 280, type: 'expense', category: 'Travel', date: `${m}-09`, notes: 'Hiking weekend stay' });
      }
    }

    console.log(`[Seeder] Inserting ${seedData.length} transactions into Neon database...`);
    await Promise.all(
      seedData.map((t) =>
        client.query(
          `INSERT INTO transactions (id, user_id, title, amount, type, category, date, notes)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [
            crypto.randomUUID(),
            finalUserId,
            t.title,
            t.amount,
            t.type,
            t.category,
            t.date,
            t.notes || null,
          ]
        )
      )
    );

    console.log('\n======================================================');
    console.log(' DATABASE SEEDING COMPLETED SUCCESSFULLY!');
    console.log(` Seeded: 1 default user & ${seedData.length} detailed transactions.`);
    console.log('------------------------------------------------------');
    console.log(` Login Email:    ${defaultEmail}`);
    console.log(` Login Password: ${defaultPassword}`);
    console.log('======================================================\n');
  } catch (error) {
    console.error('[Seeder] Error during database seeding:', error);
  } finally {
    client.release();
    await pool.end();
  }
};

seedDirect();
