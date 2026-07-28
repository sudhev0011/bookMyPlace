import { Request, Response, NextFunction } from 'express';
import { ITokenProvider } from '../../domain/providers/ITokenProvider.js';


export interface AuthenticatedRequest extends Request {
  user?: {
    userId: string;
    role: 'user' | 'admin';
  };
}

export class AuthMiddleware {
  constructor(private tokenProvider: ITokenProvider) {}

  public authenticate = (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    // Read JWT from httpOnly cookie instead of Authorization header
    const token = req.cookies?.token;

    if (!token) {
      res.status(401).json({ message: 'Authentication token missing or invalid' });
      return;
    }

    const payload = this.tokenProvider.verifyToken(token);

    if (!payload) {
      res.status(401).json({ message: 'Invalid or expired token' });
      return;
    }

    req.user = payload;
    next();
  };

  public requireRole = (role: 'admin' | 'user') => {
    return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
      if (!req.user || req.user.role !== role) {
        res.status(403).json({ message: 'Forbidden: Insufficient permissions' });
        return;
      }
      next();
    };
  };
}