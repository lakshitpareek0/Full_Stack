import { Request, Response, NextFunction } from 'express';
import { CategoryService } from './category.service.js';
import { createCategorySchema } from './category.validation.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import { cacheService } from '../../config/redis.js';

export class CategoryController {
  public static async getAll(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const cached = await cacheService.get<any>('categories:all');
      if (cached) {
        sendSuccess(res, { categories: cached }, 'Categories fetched successfully (cached)');
        return;
      }

      const categories = await CategoryService.getAllCategories();
      await cacheService.set('categories:all', categories, 3600);
      sendSuccess(res, { categories }, 'Categories fetched successfully');
    } catch (error) {
      next(error);
    }
  }

  public static async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const targetId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const cached = await cacheService.get<any>(`category:${targetId}`);
      if (cached) {
        sendSuccess(res, { category: cached }, 'Category fetched successfully (cached)');
        return;
      }

      const category = await CategoryService.getCategoryById(targetId);
      await cacheService.set(`category:${targetId}`, category, 3600);
      sendSuccess(res, { category }, 'Category fetched successfully');
    } catch (error) {
      next(error);
    }
  }

  public static async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const validatedData = createCategorySchema.parse(req.body);
      const category = await CategoryService.createCategory(validatedData);
      await cacheService.del('categories:all');
      sendSuccess(res, { category }, 'Category created successfully', 201);
    } catch (error) {
      next(error);
    }
  }
}
