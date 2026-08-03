import { Category } from "../../../domain/entities/Category.js";
import { ICategoryRepository } from "../../../domain/repositories/ICategoryRepository.js";

export class ListCategoriesUseCase {
  constructor(private readonly categoryRepo: ICategoryRepository) {}

  async execute(activeOnly = false): Promise<Category[]> {
    return activeOnly ? this.categoryRepo.findActive() : this.categoryRepo.findAll();
  }
}