import jwt from 'jsonwebtoken';

export const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'aura_budget_secret_token_12345_premium_99', {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  });
};
