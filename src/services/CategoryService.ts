import { ICategory } from "../domain/entities/Category.js";
import { ICategoryRepository } from "../domain/repositories/ICategoryRepository.js";

export class CategoryService {
  constructor(private categoryRepository: ICategoryRepository) {}

  async createCategory(data: { name: string; description?: string }): Promise<ICategory> {
    const slug = data.name.toLowerCase().trim().replace(/ /g, '-').replace(/[^\w-]+/g, '');
    
    const existing = await this.categoryRepository.findBySlug(slug);
    if (existing) {
      throw new Error('Category already exists');
    }

    return this.categoryRepository.create({
      name: data.name,
      slug,
      description: data.description,
      isActive: true,
    });
  }

  async getAllCategories(activeOnly = true): Promise<ICategory[]> {
    return this.categoryRepository.findAll(activeOnly);
  }
}