import { Request, Response, NextFunction } from 'express';
import { AuthService } from './auth.service.js';
import { registerSchema, loginSchema } from './auth.validation.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import { env } from '../../config/env.js';

const COOKIE_NAME = 'token';
const COOKIE_MAX_AGE = 7 * 24 * 60 * 60 * 1000; // 7 days

export const setAuthCookie = (res: Response, token: string): void => {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: env.NODE_ENV === 'production' ? 'none' : 'lax',
    maxAge: COOKIE_MAX_AGE,
    path: '/',
  });
};

export const clearAuthCookie = (res: Response): void => {
  res.cookie(COOKIE_NAME, '', {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: env.NODE_ENV === 'production' ? 'none' : 'lax',
    expires: new Date(0),
    path: '/',
  });
};

export class AuthController {
  public static async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const validatedData = registerSchema.parse(req.body);
      const result = await AuthService.register(validatedData);

      setAuthCookie(res, result.token);
      sendSuccess(res, { user: result.user, token: result.token }, 'Registration successful', 201);
    } catch (error) {
      next(error);
    }
  }

  public static async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const validatedData = loginSchema.parse(req.body);
      const result = await AuthService.login(validatedData);

      setAuthCookie(res, result.token);
      sendSuccess(res, { user: result.user, token: result.token }, 'Login successful', 200);
    } catch (error) {
      next(error);
    }
  }

  public static logout(_req: Request, res: Response): void {
    clearAuthCookie(res);
    sendSuccess(res, null, 'Logged out successfully', 200);
  }

  public static async getMe(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        return next(new Error('User not found on request'));
      }
      sendSuccess(res, { user: req.user.toSafeObject() }, 'Session active', 200);
    } catch (error) {
      next(error);
    }
  }
}
