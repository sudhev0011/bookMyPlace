import { Category } from "../../../../domain/entities/Category.js";
import { ICategoryRepository } from "../../../../domain/repositories/ICategoryRepository.js";
import { CategoryModel, CategoryDocument } from "../models/category.model.js";
import { CategoryMapper } from "../../mappers/category.mapper.js";
import { BaseMongoRepository } from "./base.repository.js";

export class CategoryRepository
  extends BaseMongoRepository<Category, CategoryDocument>
  implements ICategoryRepository
{
  constructor() {
    super(CategoryModel);
  }

  protected toDomain(doc: CategoryDocument): Category {
    return CategoryMapper.toDomain(doc);
  }

  protected toPersistence(entity: Category): Partial<CategoryDocument> {
    return CategoryMapper.toPersistence(entity);
  }

  async findByName(name: string): Promise<Category | null> {
    const doc = await CategoryModel.findOne({
      name: name.trim(),
    }).exec();

    return doc ? this.toDomain(doc) : null;
  }

  async findActive(): Promise<Category[]> {
    const docs = await CategoryModel.find({ isActive: true }).exec();
    return docs.map((doc) => this.toDomain(doc));
  }
}