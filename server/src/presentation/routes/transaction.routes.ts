import { Router } from 'express';
import { TransactionController } from '../controllers/TransactionController.js';
import { validateRequest } from '../middleware/validate.js';
import { protect } from '../middleware/auth.js';
import {
  createTransactionSchema,
  updateTransactionSchema,
  transactionIdSchema,
} from '../../application/validators/transaction.validator.js';

const router = Router();
const controller = new TransactionController();

// Apply auth protection middleware globally for all transactions routes
router.use(protect as any);

// Seed route
router.post('/seed', controller.seedTransactions as any);

// CRUD routes
router.post('/', validateRequest(createTransactionSchema), controller.create as any);
router.get('/', controller.getAll as any);
router.get('/stats', controller.getStats as any);
router.delete('/', controller.clearAll as any);
router.get('/:id', validateRequest(transactionIdSchema), controller.getById as any);
router.put('/:id', validateRequest(updateTransactionSchema), controller.update as any);
router.delete('/:id', validateRequest(transactionIdSchema), controller.delete as any);

export default router;
