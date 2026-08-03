import { Booking } from "../../../domain/entities/Booking.js";
import { IBookingRepository } from "../../../domain/repositories/IBookingRepository.js";

export class ListBookingsByOwnerUseCase {
  constructor(private readonly bookingRepo: IBookingRepository) {}

  /** All bookings across services owned by ownerId (Booking.adminId). */
  async execute(ownerId: string): Promise<Booking[]> {
    return this.bookingRepo.findByAdminId(ownerId);
  }
}