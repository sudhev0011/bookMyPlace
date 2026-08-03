import { Service } from "../../../domain/entities/Service.js";
import { IServiceRepository } from "../../../domain/repositories/IServiceRepository.js";

export class ListServicesByOwnerUseCase {
  constructor(private readonly serviceRepo: IServiceRepository) {}

  async execute(ownerId: string): Promise<Service[]> {
    return this.serviceRepo.findByAdminId(ownerId);
  }
}