import { ICategory } from "../entities/Category.js";

export interface ICategoryRepository {
  create(category: Omit<ICategory, 'id'>): Promise<ICategory>;
  findById(id: string): Promise<ICategory | null>;
  findBySlug(slug: string): Promise<ICategory | null>;
  findAll(activeOnly?: boolean): Promise<ICategory[]>;
  update(id: string, category: Partial<ICategory>): Promise<ICategory | null>;
  delete(id: string): Promise<boolean>;
}