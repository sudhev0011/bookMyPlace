import { Category } from "../../../domain/entities/Category.js";
import { ICategoryRepository } from "../../../domain/repositories/ICategoryRepository.js";

export class SetCategoryStatusUseCase {
  constructor(private readonly categoryRepo: ICategoryRepository) {}

  async execute(categoryId: string, activate: boolean): Promise<Category> {
    const category = await this.categoryRepo.findById(categoryId);
    if (!category) throw new Error("Category not found");

    const updated = activate ? category.activate() : category.deactivate();

    const result = await this.categoryRepo.update(categoryId, updated);
    if (!result) throw new Error("Failed to update category status");
    return result;
  }
}