import { NextFunction, Request, Response } from 'express';
import { AuthService } from '../../services/AuthService.js';
import ResponseHandler from '../../utils/ResponseHandler.js';
import HTTP_STATUS from '../../utils/httpStatusCodes.js';
import { AUTH_SUCCESS_MESSAGES, PROFILE_SUCCESS_MESSAGES } from '../../utils/messages.js';
import { AppError } from '../../utils/AppError.js';

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production', // true in production (HTTPS)
  sameSite: 'lax' as const,                       // protects against CSRF
  maxAge: 7 * 24 * 60 * 60 * 1000,               // 7 days
};

export class AuthController {
  constructor(private authService: AuthService) {}

  public register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { user, token } = await this.authService.registerUser(req.body);
      
      res.cookie('token', token, COOKIE_OPTIONS);
      ResponseHandler.success(
        res, 
        AUTH_SUCCESS_MESSAGES.USER_CREATED, 
        HTTP_STATUS.CREATED, 
        { user }
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Registration failed.';
      next(new AppError(message, HTTP_STATUS.BAD_REQUEST));
    }
  };

  public login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { email, password } = req.body;
      const { user, token } = await this.authService.login(email, password);

      res.cookie('token', token, COOKIE_OPTIONS);
      ResponseHandler.success(
        res, 
        AUTH_SUCCESS_MESSAGES.LOGIN_SUCCESSFUL, 
        HTTP_STATUS.OK, 
        { user }
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Login failed.';
      next(new AppError(message, HTTP_STATUS.BAD_REQUEST));
    }
  };

  public logout = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      res.clearCookie('token', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
      });
      ResponseHandler.success(res, AUTH_SUCCESS_MESSAGES.LOGOUT_SUCCESSFUL, HTTP_STATUS.OK);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Logout failed.';
      next(new AppError(message, HTTP_STATUS.INTERNAL_SERVER_ERROR));
    }
  };

  public getMe = async (req: any, res: Response, next: NextFunction): Promise<void> => {
    try {
      ResponseHandler.success(
        res, 
        PROFILE_SUCCESS_MESSAGES.PROFILE_FETCHED, 
        HTTP_STATUS.OK, 
        { user: req.user }
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to fetch user profile.';
      next(new AppError(message, HTTP_STATUS.INTERNAL_SERVER_ERROR));
    }
  };
}