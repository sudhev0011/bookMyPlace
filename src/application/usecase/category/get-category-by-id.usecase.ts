import { Category } from "../../../domain/entities/Category.js";
import { ICategoryRepository } from "../../../domain/repositories/ICategoryRepository.js";

export class GetCategoryByIdUseCase {
  constructor(private readonly categoryRepo: ICategoryRepository) {}

  async execute(categoryId: string): Promise<Category> {
    const category = await this.categoryRepo.findById(categoryId);
    if (!category) throw new Error("Category not found");
    return category;
  }
}