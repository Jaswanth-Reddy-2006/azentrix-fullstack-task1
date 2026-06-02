import type { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { AppError } from '../../domain/errors/AppError.js';

export const validateRequest = (schema: z.ZodTypeAny) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await schema.parseAsync({
        body: req.body,
        query: req.query,
        params: req.params,
      });
      next();
    } catch (error: any) {
      const messages = error.errors.map((x: any) => `${x.path.join('.')}: ${x.message}`).join(', ');
      next(new AppError(`Validation failed: ${messages}`, 400));
    }
  };
};
export default validateRequest;
