import { ICategory } from "../../domain/entities/Category.js";
import { ICategoryRepository } from "../../domain/repositories/ICategoryRepository.js";
import { CategoryModel, ICategoryDocument } from "../database/schemas/CategorySchema.js";

export class MongoCategoryRepository implements ICategoryRepository {
  private mapToEntity(doc: ICategoryDocument): ICategory {
    return {
      id: doc._id.toString(),
      name: doc.name,
      slug: doc.slug,
      description: doc.description,
      isActive: doc.isActive,
    };
  }

  async create(category: Omit<ICategory, 'id'>): Promise<ICategory> {
    const created = await CategoryModel.create(category);
    return this.mapToEntity(created);
  }

  async findById(id: string): Promise<ICategory | null> {
    const doc = await CategoryModel.findById(id);
    return doc ? this.mapToEntity(doc) : null;
  }

  async findBySlug(slug: string): Promise<ICategory | null> {
    const doc = await CategoryModel.findOne({ slug });
    return doc ? this.mapToEntity(doc) : null;
  }

  async findAll(activeOnly = true): Promise<ICategory[]> {
    const filter = activeOnly ? { isActive: true } : {};
    const docs = await CategoryModel.find(filter);
    return docs.map((doc) => this.mapToEntity(doc));
  }

  async update(id: string, category: Partial<ICategory>): Promise<ICategory | null> {
    const doc = await CategoryModel.findByIdAndUpdate(id, category, { new: true });
    return doc ? this.mapToEntity(doc) : null;
  }

  async delete(id: string): Promise<boolean> {
    const result = await CategoryModel.findByIdAndDelete(id);
    return !!result;
  }
}