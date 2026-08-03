import { Booking } from "../../../domain/entities/Booking.js";
import { IBookingRepository } from "../../../domain/repositories/IBookingRepository.js";

export class CompleteBookingUseCase {
  constructor(private readonly bookingRepo: IBookingRepository) {}

  async execute(bookingId: string, requestingOwnerId: string): Promise<Booking> {
    const booking = await this.bookingRepo.findById(bookingId);
    if (!booking) throw new Error("Booking not found");

    if (booking.adminId !== requestingOwnerId) {
      throw new Error("You do not have permission to complete this booking");
    }

    const completed = booking.complete();
    const result = await this.bookingRepo.update(bookingId, completed);
    if (!result) throw new Error("Failed to complete booking");
    return result;
  }
}