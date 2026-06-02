import type { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../../infrastructure/security/jwt.js';
import { AppError } from '../../domain/errors/AppError.js';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
  };
}

export const protect = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    let token = '';

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return next(new AppError('Not authorized to access this route', 401));
    }

    const decoded = verifyAccessToken(token);
    req.user = { id: decoded.userId };
    next();
  } catch (error) {
    next(new AppError('Not authorized to access this route', 401));
  }
};
export default protect;
