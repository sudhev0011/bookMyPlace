import { Request, Response, NextFunction } from 'express';
import { ITokenProvider } from '../../domain/providers/ITokenProvider.js';
import ResponseHandler from '../../utils/ResponseHandler.js';
import HTTP_STATUS from '../../utils/httpStatusCodes.js';
import { AUTH_ERROR_MESSAGES } from '../../utils/messages.js';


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
      ResponseHandler.error(res, 'Authentication token missing or invalid', HTTP_STATUS.UNAUTHORIZED);
      return;
    }

    const payload = this.tokenProvider.verifyAccessToken(token);

    if (!payload) {
      ResponseHandler.error(res, 'Invalid or expired token', HTTP_STATUS.UNAUTHORIZED);
      return;
    }

    req.user = payload;
    next();
  };

  public requireRole = (role: 'admin' | 'user') => {
    return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
      if (!req.user || req.user.role !== role) {
        ResponseHandler.error(res, AUTH_ERROR_MESSAGES.UNAUTHORIZED, HTTP_STATUS.FORBIDDEN);
        return;
      }
      next();
    };
  };
}