import { IService } from "../entities/Service.js";

export interface IServiceFilterQuery {
  search?: string;
  categoryId?: string;
  district?: string;
  minPrice?: number;
  maxPrice?: number;
  startDate?: Date;
  endDate?: Date;
  page?: number;
  limit?: number;
}

export interface IServiceRepository {
  create(service: Omit<IService, 'id'>): Promise<IService>;
  findById(id: string): Promise<IService | null>;
  find(filter: IServiceFilterQuery): Promise<{ services: IService[]; total: number }>;
  update(id: string, service: Partial<IService>): Promise<IService | null>;
  delete(id: string): Promise<boolean>;
  compareAndIncrementVersion(id: string, version: number): Promise<boolean>;
}