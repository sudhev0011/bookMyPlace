import { Category } from "../../../domain/entities/Category.js";
import { CategoryDocument } from "../mongodb/models/category.model.js";

export class CategoryMapper {
  static toDomain(doc: CategoryDocument): Category {
    return Category.fromPersistence({
      id: doc._id.toString(),
      name: doc.name,
      description: doc.description,
      isActive: doc.isActive,
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
    });
  }

  static toPersistence(category: Category) {
    return {
      name: category.name,
      description: category.description,
      isActive: category.isActive,
    };
  }
}