import { IAvailability, IContactDetails, ILocation, IService } from "../domain/entities/Service.js";
import { ICategoryRepository } from "../domain/repositories/ICategoryRepository.js";
import { IServiceFilterQuery, IServiceRepository } from "../domain/repositories/IServiceRepository.js";

export interface ICreateServiceDTO {
  title: string;
  categoryId: string;
  pricePerDay: number;
  description: string;
  location: ILocation;
  availability: IAvailability[];
  contactDetails: IContactDetails;
  createdBy: string;
}

export class ServiceService {
  constructor(
    private serviceRepository: IServiceRepository,
    private categoryRepository: ICategoryRepository
  ) {}

  async createService(dto: ICreateServiceDTO): Promise<IService> {
    // 1. Verify that the requested category exists and is active
    const category = await this.categoryRepository.findById(dto.categoryId);
    if (!category || !category.isActive) {
      throw new Error('Invalid or inactive category');
    }

    // 2. Validate availability date ranges
    for (const range of dto.availability) {
      if (range.from >= range.to) {
        throw new Error('Availability "from" date must be before "to" date');
      }
    }

    return this.serviceRepository.create(dto);
  }

  async getServiceById(id: string): Promise<IService> {
    const service = await this.serviceRepository.findById(id);
    if (!service) {
      throw new Error('Service not found');
    }
    return service;
  }

  async searchAndFilterServices(query: IServiceFilterQuery): Promise<{ services: IService[]; total: number }> {
    const page = query.page && query.page > 0 ? query.page : 1;
    const limit = query.limit && query.limit > 0 ? query.limit : 10;

    return this.serviceRepository.find({
      ...query,
      page,
      limit,
    });
  }

  async updateService(id: string, adminId: string, updates: Partial<IService>): Promise<IService> {
    const existing = await this.serviceRepository.findById(id);
    if (!existing) {
      throw new Error('Service not found');
    }

    // Ensure the updating admin is the creator/owner (or general admin rule)
    if (existing.createdBy !== adminId) {
      throw new Error('Unauthorized to update this service');
    }

    if (updates.categoryId) {
      const category = await this.categoryRepository.findById(updates.categoryId);
      if (!category || !category.isActive) {
        throw new Error('Invalid or inactive category');
      }
    }

    const updated = await this.serviceRepository.update(id, updates);
    if (!updated) {
      throw new Error('Failed to update service');
    }
    return updated;
  }

  async deleteService(id: string, adminId: string): Promise<boolean> {
    const existing = await this.serviceRepository.findById(id);
    if (!existing) {
      throw new Error('Service not found');
    }

    if (existing.createdBy !== adminId) {
      throw new Error('Unauthorized to delete this service');
    }

    return this.serviceRepository.delete(id);
  }
}