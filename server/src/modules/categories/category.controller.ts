import { Request, Response, NextFunction } from 'express';
import { CategoryService } from './category.service.js';
import { createCategorySchema } from './category.validation.js';
import { sendSuccess } from '../../utils/apiResponse.js';

export class CategoryController {
  public static async getAll(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const categories = await CategoryService.getAllCategories();
      sendSuccess(res, { categories }, 'Categories fetched successfully');
    } catch (error) {
      next(error);
    }
  }

  public static async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const targetId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const category = await CategoryService.getCategoryById(targetId);
      sendSuccess(res, { category }, 'Category fetched successfully');
    } catch (error) {
      next(error);
    }
  }

  public static async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const validatedData = createCategorySchema.parse(req.body);
      const category = await CategoryService.createCategory(validatedData);
      sendSuccess(res, { category }, 'Category created successfully', 201);
    } catch (error) {
      next(error);
    }
  }
}
