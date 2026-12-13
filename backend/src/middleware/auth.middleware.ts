
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { getJwtSecret } from '../config/jwt';
export interface AuthRequest extends Request {
  user?: {
    userId: string;
    role: 'USER' | 'ADMIN';
  };
}

export const authenticate = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      message: 'Authentication token required',
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(
      token,
      getJwtSecret()
    ) as AuthRequest['user'];

    if (!decoded?.userId || !decoded.role) {
      return res.status(401).json({
        message: 'Invalid authentication token',
      });
    }

    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({
      message: 'Invalid or expired token',
    });
  }
};
