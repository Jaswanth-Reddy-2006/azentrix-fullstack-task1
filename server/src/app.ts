import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import mongoSanitize from 'express-mongo-sanitize';
import { apiLimiter } from './presentation/middleware/rate-limiter.js';
import { errorHandler } from './presentation/middleware/error.js';
import authRouter from './presentation/routes/auth.routes.js';
import transactionRouter from './presentation/routes/transaction.routes.js';

const app = express();

// 1. Security HTTP Headers
app.use(helmet());

// 2. CORS Configuration
app.use(
  cors({
    origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true,
  })
);

// 3. Request Parsers (Support base64 avatar uploads up to 10MB)
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 4. Sanitization against MongoDB query injections
app.use(mongoSanitize());

// 5. Apply Global API Rate Limiter
app.use('/api', apiLimiter);

// Register Auth Routes
app.use('/api/auth', authRouter);
app.use('/api/transactions', transactionRouter);

// 6. Health Indicator Route
app.get('/api/health', (req, res) => {
  res.status(200).json({ success: true, status: 'healthy', timestamp: new Date() });
});

// Fallback 404 Route
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `Can't find route ${req.originalUrl} on this server`,
  });
});

// 7. Global Catch-All Error Handler Middleware
app.use(errorHandler);

export default app;
