import { randomUUID } from "crypto";
import { Category } from "../../../domain/entities/Category.js";
import { ICategoryRepository } from "../../../domain/repositories/ICategoryRepository.js";
import { NotFoundError } from "../../../domain/errors/errors.js";

export interface CreateCategoryInput {
  name: string;
  description?: string;
}

export class CreateCategoryUseCase {
  constructor(private readonly categoryRepo: ICategoryRepository) {}

  async execute(input: CreateCategoryInput): Promise<Category> {
    const existing = await this.categoryRepo.findByName(input.name);
    if (existing) {
      throw new NotFoundError(`Category "${input.name}" already exists`);
    }

    const category = Category.create({
      id: randomUUID(),
      name: input.name,
      description: input.description,
    });

    return this.categoryRepo.create(category);
  }
}