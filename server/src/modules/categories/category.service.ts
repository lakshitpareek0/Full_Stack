import { Category, ICategory } from './category.model.js';
import { CreateCategoryInput } from './category.validation.js';
import { AppError } from '../../utils/appError.js';

export class CategoryService {
  public static async getAllCategories(): Promise<ICategory[]> {
    return Category.find().sort({ name: 1 });
  }

  public static async getCategoryById(id: string): Promise<ICategory> {
    const category = await Category.findById(id);
    if (!category) {
      throw new AppError('Category not found', 404);
    }
    return category;
  }

  public static async createCategory(data: CreateCategoryInput): Promise<ICategory> {
    const slug = data.slug || data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

    const existingName = await Category.findOne({ name: data.name });
    if (existingName) {
      throw new AppError('A category with this name already exists', 409);
    }

    const existingSlug = await Category.findOne({ slug });
    if (existingSlug) {
      throw new AppError('A category with this slug already exists', 409);
    }

    return Category.create({
      name: data.name,
      slug,
      description: data.description || '',
    });
  }
}
