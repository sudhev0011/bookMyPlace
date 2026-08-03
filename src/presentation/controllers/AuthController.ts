import { NextFunction, Request, Response } from 'express';
import { RegisterUserUseCase } from '../../application/usecase/auth/register.usecase.js';
import { LoginUseCase } from '../../application/usecase/auth/login.usecase.js';
import { LogoutUseCase } from '../../application/usecase/auth/logout.usecase.js';
import { RefreshTokenUseCase } from '../../application/usecase/auth/refresh-token.usecase.js';
import { IUserRepository } from '../../domain/repositories/IUserRepository.js';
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
  constructor(
    private registerUseCase: RegisterUserUseCase,
    private loginUseCase: LoginUseCase,
    private logoutUseCase: LogoutUseCase,
    private refreshTokenUseCase: RefreshTokenUseCase,
    private userRepository: IUserRepository
  ) {}

  public register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { user, tokens } = await this.registerUseCase.execute(req.body);
      
      res.cookie('token', tokens.accessToken, COOKIE_OPTIONS);
      res.cookie('refreshToken', tokens.refreshToken, COOKIE_OPTIONS);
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
      const { user, tokens } = await this.loginUseCase.execute({ email, password });

      res.cookie('token', tokens.accessToken, COOKIE_OPTIONS);
      res.cookie('refreshToken', tokens.refreshToken, COOKIE_OPTIONS);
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

  public logout = async (req: any, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user?.userId;
      if (userId) {
        await this.logoutUseCase.execute({ userId });
      }
      res.clearCookie('token', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
      });
      res.clearCookie('refreshToken', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
      });
      ResponseHandler.success(res, AUTH_SUCCESS_MESSAGES.LOGOUT_SUCCESSFUL, HTTP_STATUS.OK);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Logout failed.';
      next(new AppError(message, HTTP_STATUS.BAD_REQUEST));
    }
  };

  public refresh = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const refreshToken = req.cookies?.refreshToken;
      if (!refreshToken) {
        throw new AppError('Refresh token missing.', HTTP_STATUS.UNAUTHORIZED);
      }

      const tokens = await this.refreshTokenUseCase.execute({ refreshToken });

      res.cookie('token', tokens.accessToken, COOKIE_OPTIONS);
      res.cookie('refreshToken', tokens.refreshToken, COOKIE_OPTIONS);

      ResponseHandler.success(res, 'Tokens refreshed successfully.', HTTP_STATUS.OK);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Token refresh failed.';
      next(new AppError(message, HTTP_STATUS.UNAUTHORIZED));
    }
  };

  public getMe = async (req: any, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        throw new AppError('Unauthorized', HTTP_STATUS.UNAUTHORIZED);
      }
      const user = await this.userRepository.findById(userId);
      if (!user) {
        throw new AppError('User not found', HTTP_STATUS.NOT_FOUND);
      }
      
      ResponseHandler.success(
        res, 
        PROFILE_SUCCESS_MESSAGES.PROFILE_FETCHED, 
        HTTP_STATUS.OK, 
        { 
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            isBlocked: user.isBlocked
          } 
        }
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to fetch user profile.';
      const status = error instanceof AppError ? error.statusCode : HTTP_STATUS.INTERNAL_SERVER_ERROR;
      next(new AppError(message, status));
    }
  };
}