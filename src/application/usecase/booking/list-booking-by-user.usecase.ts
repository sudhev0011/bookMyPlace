import { Booking } from "../../../domain/entities/Booking.js";
import { IBookingRepository } from "../../../domain/repositories/IBookingRepository.js";

export type BookingTimeframe = "all" | "upcoming" | "past";

export class ListBookingsByUserUseCase {
  constructor(private readonly bookingRepo: IBookingRepository) {}

  async execute(userId: string, timeframe: BookingTimeframe = "all"): Promise<Booking[]> {
    const bookings = await this.bookingRepo.findByUserId(userId);

    if (timeframe === "upcoming") return bookings.filter((b) => b.isUpcoming());
    if (timeframe === "past") return bookings.filter((b) => b.isPast());
    return bookings;
  }
}