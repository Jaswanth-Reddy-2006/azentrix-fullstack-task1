import mongoose from 'mongoose';
import pg from 'pg';

const { Pool } = pg;

let pgPool: pg.Pool | null = null;
let usePostgres = false;

export const isPostgresActive = (): boolean => {
  return usePostgres;
};

export const getPgPool = (): pg.Pool => {
  if (!pgPool) {
    throw new Error('PostgreSQL database pool not initialized');
  }
  return pgPool;
};

export const connectDB = async (): Promise<void> => {
  const databaseUrl = process.env.DATABASE_URL;

  if (databaseUrl && (databaseUrl.startsWith('postgres://') || databaseUrl.startsWith('postgresql://'))) {
    try {
      console.log('[Database] Connecting to PostgreSQL (Neon Tech)...');
      pgPool = new Pool({
        connectionString: databaseUrl,
        ssl: {
          rejectUnauthorized: false // Neon requires SSL
        }
      });

      // Verify connection
      const client = await pgPool.connect();
      console.log('[Database] PostgreSQL Connected successfully!');
      
      // Run schema initialization
      await initializePgSchema(client);
      client.release();
      
      usePostgres = true;
      return;
    } catch (error: any) {
      console.error(`[Database] PostgreSQL Connection Error: ${error.message}`);
      process.exit(1);
    }
  }

  // Fallback to MongoDB
  try {
    let mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/aura-budget';
    
    // Check if we should use in-memory database fallback
    if (mongoUri.startsWith('mongodb://127.0.0.1:27017') || mongoUri.startsWith('mongodb://localhost:27017')) {
      try {
        console.log('[Database] Attempting to start in-memory MongoDB server...');
        const { MongoMemoryServer } = await import('mongodb-memory-server');
        const mongoServer = await MongoMemoryServer.create();
        mongoUri = mongoServer.getUri();
        console.log(`[Database] In-Memory MongoDB Server started at: ${mongoUri}`);
      } catch (memError: any) {
        console.log(`[Database] Fallback loading error: ${memError.message}. Using local default port.`);
      }
    }

    const conn = await mongoose.connect(mongoUri);
    console.log(`[Database] MongoDB Connected: ${conn.connection.host}`);
  } catch (error: any) {
    console.error(`[Database] MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

const initializePgSchema = async (client: pg.PoolClient): Promise<void> => {
  console.log('[Database] Initializing PostgreSQL tables...');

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
      is_tax_deductible BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  console.log('[Database] PostgreSQL tables initialized successfully!');
};

export default connectDB;
