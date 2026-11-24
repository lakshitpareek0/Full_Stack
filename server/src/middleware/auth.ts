import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User, IUser, UserRole } from '../modules/users/user.model.js';
import { AppError } from '../utils/appError.js';

interface JwtPayload {
  userId: string;
  role: UserRole;
  email: string;
}

export const authenticate = async (
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    let token: string | undefined;

    // 1. Check httpOnly cookie
    if (req.cookies && req.cookies.token) {
      token = req.cookies.token;
    }
    // 2. Fallback to Authorization header Bearer token
    else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      throw new AppError('Authentication required. Please log in to proceed.', 401);
    }

    // 3. Verify JWT
    let decoded: JwtPayload;
    try {
      decoded = jwt.verify(token, env.JWT_SECRET) as JwtPayload;
    } catch {
      throw new AppError('Invalid or expired authentication session. Please log in again.', 401);
    }

    // 4. Verify user exists in database
    const user = await User.findById(decoded.userId);
    if (!user) {
      throw new AppError('User account associated with this session no longer exists.', 401);
    }

    // 5. Verify user status
    if (user.status === 'SUSPENDED') {
      throw new AppError('Account is suspended. You cannot access this platform. Please contact administrator.', 403);
    }

    // 6. Attach user to request
    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

export const authorize = (...allowedRoles: UserRole[]) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new AppError('Authentication required.', 401));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError(
          `Access forbidden: requires ${allowedRoles.join(' or ')} permission level.`,
          403,
        ),
      );
    }

    next();
  };
};
