import { Request, Response } from 'express';
import { AuthService } from '../../services/AuthService.js';

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production', // true in production (HTTPS)
  sameSite: 'lax' as const,                       // protects against CSRF
  maxAge: 7 * 24 * 60 * 60 * 1000,               // 7 days
};

export class AuthController {
  constructor(private authService: AuthService) {}

  public register = async (req: Request, res: Response): Promise<void> => {
    try {
      const { user, token } = await this.authService.registerUser(req.body);
      
      res.cookie('token', token, COOKIE_OPTIONS);
      res.status(201).json({ user });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  };

  public login = async (req: Request, res: Response): Promise<void> => {
    try {
      const { email, password } = req.body;
      const { user, token } = await this.authService.login(email, password);

      res.cookie('token', token, COOKIE_OPTIONS);
      res.json({ user });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  };

  public logout = async (_req: Request, res: Response): Promise<void> => {
    res.clearCookie('token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
    });
    res.json({ message: 'Logged out successfully' });
  };

  public getMe = async (req: any, res: Response): Promise<void> => {
    // Useful for frontend initialization to restore active auth session
    res.json({ user: req.user });
  };
}