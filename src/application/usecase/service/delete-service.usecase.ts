import { IServiceRepository } from "../../../domain/repositories/IServiceRepository.js";
import { IBookingRepository } from "../../../domain/repositories/IBookingRepository.js";
import { AuthorizationError, ConflictError, NotFoundError } from "../../../domain/errors/errors.js";

export class DeleteServiceUseCase {
  constructor(
    private readonly serviceRepo: IServiceRepository,
    private readonly bookingRepo: IBookingRepository
  ) {}

  async execute(serviceId: string, requestingAdminId: string): Promise<void> {
    const service = await this.serviceRepo.findById(serviceId);
    if (!service) throw new NotFoundError("Service not found");

    if (service.adminId !== requestingAdminId) {
      throw new AuthorizationError("You do not have permission to delete this service");
    }

    const bookings = await this.bookingRepo.findByServiceId(serviceId);
    const hasActiveBooking = bookings.some((b) => b.isUpcoming() || b.status === "confirmed");
    if (hasActiveBooking) {
      throw new ConflictError("Cannot delete a service with active or upcoming bookings");
    }

    const deleted = await this.serviceRepo.delete(serviceId);
    if (!deleted) throw new ConflictError("Failed to delete service");
  }
}