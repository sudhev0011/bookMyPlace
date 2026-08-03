import { Booking } from "../../../domain/entities/Booking.js";
import { IBookingRepository } from "../../../domain/repositories/IBookingRepository.js";

export class GetBookingByIdUseCase {
  constructor(private readonly bookingRepo: IBookingRepository) {}

  async execute(bookingId: string, requestingUserId: string): Promise<Booking> {
    const booking = await this.bookingRepo.findById(bookingId);
    if (!booking) throw new Error("Booking not found");

    const isBooker = booking.userId === requestingUserId;
    const isServiceOwner = booking.adminId === requestingUserId;
    if (!isBooker && !isServiceOwner) {
      throw new Error("You do not have permission to view this booking");
    }

    return booking;
  }
}