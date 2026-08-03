import { Category } from "../entities/Category.js";
import { IBaseRepository } from "./IBaseRepository.js";

export interface ICategoryRepository extends IBaseRepository<Category> {
  findByName(name: string): Promise<Category | null>;
  findActive(): Promise<Category[]>;
}