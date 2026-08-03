import { Service } from "../entities/Service.js";
import { IBaseRepository } from "./IBaseRepository.js";
import { PaginatedResult, Pagination } from "./shared/pagination.js";

export interface ServiceFilters {
  categoryId?: string;
  adminId?: string;
  city?: string;
  minPrice?: number;
  maxPrice?: number;
  keyword?: string;
  availableOn?: Date;
}

export type ServiceSortBy = "pricePerDay" | "createdAt";

export interface IServiceRepository extends IBaseRepository<Service> {
  findWithFilters(
    filters: ServiceFilters,
    pagination: Pagination & { sortBy?: ServiceSortBy },
  ): Promise<PaginatedResult<Service>>;
  findByAdminId(adminId: string): Promise<Service[]>;
}
