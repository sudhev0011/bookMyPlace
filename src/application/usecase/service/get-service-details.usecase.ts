import { Service } from "../../../domain/entities/Service.js";
import { NotFoundError } from "../../../domain/errors/errors.js";
import { IServiceRepository } from "../../../domain/repositories/IServiceRepository.js";

export class GetServiceDetailsUseCase {
  constructor(private readonly serviceRepo: IServiceRepository) {}

  async execute(serviceId: string): Promise<Service> {
    const service = await this.serviceRepo.findById(serviceId);
    if (!service) throw new NotFoundError("Service not found");
    return service;
  }
}