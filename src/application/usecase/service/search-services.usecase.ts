import {
  IServiceRepository,
  ServiceFilters,
  ServiceSortBy,
} from "../../../domain/repositories/IServiceRepository.js";
import { Pagination, PaginatedResult } from "../../../domain/repositories/shared/pagination.js";
import { Service } from "../../../domain/entities/Service.js";

export interface SearchServicesInput {
  filters: ServiceFilters; // now includes availableOn directly
  page: number;
  limit: number;
  sortBy?: ServiceSortBy;
  sortOrder?: "asc" | "desc";
}

export class SearchServicesUseCase {
  constructor(private readonly serviceRepo: IServiceRepository) {}

  async execute(input: SearchServicesInput): Promise<PaginatedResult<Service>> {
    return this.serviceRepo.findWithFilters(input.filters, {
      page: input.page,
      limit: input.limit,
      sortBy: input.sortBy,
      sortOrder: input.sortOrder,
    });
  }
}