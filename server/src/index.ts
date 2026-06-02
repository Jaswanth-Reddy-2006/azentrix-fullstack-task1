import dotenv from 'dotenv';
import app from './app.js';
import { connectDB } from './infrastructure/database/db.js';

// Load dotenv environment variables
dotenv.config();

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  // 1. Connect to Database
  await connectDB();

  // 2. Start HTTP Server
  app.listen(PORT, () => {
    console.log(`[Server] BudgetFlow listening in development mode on port ${PORT}`);
  });
};

startServer().catch((err) => {
  console.error('[Server] Critical startup error:', err);
  process.exit(1);
});
