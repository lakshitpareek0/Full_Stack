import bcrypt from 'bcrypt';
import { User, SafeUser } from './user.model.js';
import { AppError } from '../../utils/appError.js';
import { UpdateProfileInput, ChangePasswordInput, UpdateUserStatusInput } from './users.validation.js';

export class UsersService {
  private static readonly SALT_ROUNDS = 10;

  public static async getProfile(userId: string): Promise<SafeUser> {
    const user = await User.findById(userId);
    if (!user) {
      throw new AppError('User profile not found.', 404);
    }
    return user.toSafeObject();
  }

  public static async updateProfile(userId: string, data: UpdateProfileInput): Promise<SafeUser> {
    const user = await User.findById(userId);
    if (!user) {
      throw new AppError('User profile not found.', 404);
    }

    if (data.name !== undefined) user.name = data.name;
    if (data.avatar !== undefined) user.avatar = data.avatar;

    await user.save();
    return user.toSafeObject();
  }

  public static async changePassword(userId: string, data: ChangePasswordInput): Promise<void> {
    const user = await User.findById(userId).select('+passwordHash');
    if (!user) {
      throw new AppError('User profile not found.', 404);
    }

    const isMatch = await user.comparePassword(data.currentPassword);
    if (!isMatch) {
      throw new AppError('Current password provided is incorrect.', 400);
    }

    user.passwordHash = await bcrypt.hash(data.newPassword, this.SALT_ROUNDS);
    await user.save();
  }

  // Administrator Actions
  public static async getAllUsers(): Promise<SafeUser[]> {
    const users = await User.find().sort({ createdAt: -1 });
    return users.map((u) => u.toSafeObject());
  }

  public static async updateUserStatus(userId: string, data: UpdateUserStatusInput): Promise<SafeUser> {
    const user = await User.findById(userId);
    if (!user) {
      throw new AppError('User not found.', 404);
    }

    if (user.role === 'ADMIN' && data.status === 'SUSPENDED') {
      throw new AppError('Cannot suspend an administrator account.', 400);
    }

    user.status = data.status;
    await user.save();
    return user.toSafeObject();
  }
}
