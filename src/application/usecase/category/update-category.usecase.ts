import { Category } from "../../../domain/entities/Category.js";
import { ICategoryRepository } from "../../../domain/repositories/ICategoryRepository.js";

export interface UpdateCategoryInput {
  categoryId: string;
  name?: string;
  description?: string;
}

export class UpdateCategoryUseCase {
  constructor(private readonly categoryRepo: ICategoryRepository) {}

  async execute(input: UpdateCategoryInput): Promise<Category> {
    const category = await this.categoryRepo.findById(input.categoryId);
    if (!category) throw new Error("Category not found");

    let updated = category;
    if (input.name !== undefined) {
      const clashing = await this.categoryRepo.findByName(input.name);
      if (clashing && clashing.id !== category.id) {
        throw new Error(`Category "${input.name}" already exists`);
      }
      updated = updated.rename(input.name);
    }
    if (input.description !== undefined) {
      updated = updated.updateDescription(input.description);
    }

    const result = await this.categoryRepo.update(input.categoryId, updated);
    if (!result) throw new Error("Failed to update category");
    return result;
  }
}