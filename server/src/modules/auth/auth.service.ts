import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { User, IUser, SafeUser } from '../users/user.model.js';
import { env } from '../../config/env.js';
import { AppError } from '../../utils/appError.js';
import { RegisterInput, LoginInput } from './auth.validation.js';

export interface AuthResult {
  user: SafeUser;
  token: string;
}

export class AuthService {
  private static readonly SALT_ROUNDS = 10;

  public static generateToken(user: IUser): string {
    return jwt.sign(
      {
        userId: user._id.toString(),
        email: user.email,
        role: user.role,
      },
      env.JWT_SECRET,
      {
        expiresIn: '7d',
      },
    );
  }

  public static async register(data: RegisterInput): Promise<AuthResult> {
    const existingUser = await User.findOne({ email: data.email });
    if (existingUser) {
      throw new AppError('An account with this email address already exists.', 409);
    }

    const passwordHash = await bcrypt.hash(data.password, this.SALT_ROUNDS);

    const user = await User.create({
      name: data.name,
      email: data.email,
      passwordHash,
      role: 'STUDENT',
      status: 'ACTIVE',
    });

    const token = this.generateToken(user);
    return {
      user: user.toSafeObject(),
      token,
    };
  }

  public static async login(data: LoginInput): Promise<AuthResult> {
    const user = await User.findOne({ email: data.email }).select('+passwordHash');
    if (!user) {
      throw new AppError('Invalid email or password.', 401);
    }

    const isMatch = await user.comparePassword(data.password);
    if (!isMatch) {
      throw new AppError('Invalid email or password.', 401);
    }

    if (user.status === 'SUSPENDED') {
      throw new AppError('Your account has been suspended. Please contact platform administration.', 403);
    }

    const token = this.generateToken(user);
    return {
      user: user.toSafeObject(),
      token,
    };
  }

  public static async getSession(userId: string): Promise<SafeUser> {
    const user = await User.findById(userId);
    if (!user) {
      throw new AppError('User profile not found.', 404);
    }

    if (user.status === 'SUSPENDED') {
      throw new AppError('Your account has been suspended.', 403);
    }

    return user.toSafeObject();
  }
}
