import { randomUUID } from "crypto";
import { Service, Location, Availability } from "../../../domain/entities/Service.js";
import { IServiceRepository } from "../../../domain/repositories/IServiceRepository.js";
import { ICategoryRepository } from "../../../domain/repositories/ICategoryRepository.js";

export interface CreateServiceInput {
  title: string;
  categoryId: string;
  description: string;
  pricePerDay: number;
  location: Location;
  availability?: Availability;
  contactInfo: string;
  adminId: string;
}

export class CreateServiceUseCase {
  constructor(
    private readonly serviceRepo: IServiceRepository,
    private readonly categoryRepo: ICategoryRepository
  ) {}

  async execute(input: CreateServiceInput): Promise<Service> {
    const category = await this.categoryRepo.findById(input.categoryId);
    if (!category) throw new Error("Category not found");
    if (!category.isActive) throw new Error("Cannot create a service under an inactive category");

    const service = Service.create({
      id: randomUUID(),
      title: input.title,
      categoryId: input.categoryId,
      description: input.description,
      pricePerDay: input.pricePerDay,
      location: input.location,
      availability: input.availability,
      contactInfo: input.contactInfo,
      adminId: input.adminId,
    });

    return this.serviceRepo.create(service);
  }
}