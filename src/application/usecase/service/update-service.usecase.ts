import { Location, Availability, Service } from "../../../domain/entities/Service.js";
import { IServiceRepository } from "../../../domain/repositories/IServiceRepository.js";
import { ICategoryRepository } from "../../../domain/repositories/ICategoryRepository.js";
import { AuthorizationError, ConflictError, NotFoundError } from "../../../domain/errors/errors.js";

export interface UpdateServiceInput {
  serviceId: string;
  requestingAdminId: string;
  title?: string;
  description?: string;
  pricePerDay?: number;
  contactInfo?: string;
  categoryId?: string;
  location?: Location;
  availability?: Availability;
}

export class UpdateServiceUseCase {
  constructor(
    private readonly serviceRepo: IServiceRepository,
    private readonly categoryRepo: ICategoryRepository
  ) {}

  async execute(input: UpdateServiceInput): Promise<Service> {
    const service = await this.serviceRepo.findById(input.serviceId);
    if (!service) throw new NotFoundError("Service not found");

    if (service.adminId !== input.requestingAdminId) {
      throw new AuthorizationError("You do not have permission to update this service");
    }

    if (input.categoryId && input.categoryId !== service.categoryId) {
      const category = await this.categoryRepo.findById(input.categoryId);
      if (!category) throw new NotFoundError("Category not found");
      if (!category.isActive) throw new ConflictError("Cannot move service to an inactive category");
    }

    const updated = service.updateDetails({
      title: input.title,
      description: input.description,
      pricePerDay: input.pricePerDay,
      contactInfo: input.contactInfo,
      categoryId: input.categoryId,
      location: input.location,
      availability: input.availability,
    });

    const result = await this.serviceRepo.update(input.serviceId, updated);
    if (!result) throw new ConflictError("Failed to update service");
    return result;
  }
}