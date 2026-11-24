import { Request, Response, NextFunction } from 'express';
import { UsersService } from './users.service.js';
import { updateProfileSchema, changePasswordSchema, updateUserStatusSchema } from './users.validation.js';
import { sendSuccess } from '../../utils/apiResponse.js';

export class UsersController {
  public static async getProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const profile = await UsersService.getProfile(req.user!._id.toString());
      sendSuccess(res, { profile }, 'Profile fetched successfully');
    } catch (error) {
      next(error);
    }
  }

  public static async updateProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const validatedData = updateProfileSchema.parse(req.body);
      const profile = await UsersService.updateProfile(req.user!._id.toString(), validatedData);
      sendSuccess(res, { profile }, 'Profile updated successfully');
    } catch (error) {
      next(error);
    }
  }

  public static async changePassword(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const validatedData = changePasswordSchema.parse(req.body);
      await UsersService.changePassword(req.user!._id.toString(), validatedData);
      sendSuccess(res, null, 'Password updated successfully');
    } catch (error) {
      next(error);
    }
  }

  // Admin endpoints
  public static async getAllUsers(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const users = await UsersService.getAllUsers();
      sendSuccess(res, { users }, 'Users retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  public static async updateUserStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const validatedData = updateUserStatusSchema.parse(req.body);
      const targetId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const user = await UsersService.updateUserStatus(targetId, validatedData);
      sendSuccess(res, { user }, `User status updated to ${validatedData.status}`);
    } catch (error) {
      next(error);
    }
  }
}
