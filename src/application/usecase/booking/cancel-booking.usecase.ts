import { Booking } from "../../../domain/entities/Booking.js";
import { IBookingRepository } from "../../../domain/repositories/IBookingRepository.js";

export class CancelBookingUseCase {
  constructor(private readonly bookingRepo: IBookingRepository) {}

  async execute(bookingId: string, requestingUserId: string): Promise<Booking> {
    const booking = await this.bookingRepo.findById(bookingId);
    if (!booking) throw new Error("Booking not found");

    const isBooker = booking.userId === requestingUserId;
    const isServiceOwner = booking.adminId === requestingUserId;
    if (!isBooker && !isServiceOwner) {
      throw new Error("You do not have permission to cancel this booking");
    }

    const cancelled = booking.cancel();
    const result = await this.bookingRepo.update(bookingId, cancelled);
    if (!result) throw new Error("Failed to cancel booking");
    return result;
  }
}