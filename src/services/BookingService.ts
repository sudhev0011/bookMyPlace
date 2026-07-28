// src/services/BookingService.ts
import { IBooking } from "../domain/entities/Booking.js";
import { IBookingRepository } from "../domain/repositories/IBookingRepository.js";
import { IServiceRepository } from "../domain/repositories/IServiceRepository.js";
import { IUserRepository } from "../domain/repositories/IUserRepository.js";
import { IEmailProvider } from "../domain/providers/IEmailProvider.js";

export class BookingService {
  constructor(
    private bookingRepository: IBookingRepository,
    private serviceRepository: IServiceRepository,
    private userRepository?: IUserRepository,
    private emailProvider?: IEmailProvider
  ) {}

  async createBooking(params: {
    userId: string;
    serviceId: string;
    startDate: Date;
    endDate: Date;
  }): Promise<IBooking> {
    const { userId, serviceId, startDate, endDate } = params;

    // 1. Validate date order
    if (startDate >= endDate) {
      throw new Error('End date must be after start date');
    }

    // 2. Check if Service exists
    const service = await this.serviceRepository.findById(serviceId);
    if (!service) {
      throw new Error('Service not found');
    }

    // 3. Ensure requested dates fall within service availability window
    const isWithinAvailability = service.availability.some(
      (window) => startDate >= window.from && endDate <= window.to
    );

    if (!isWithinAvailability) {
      throw new Error('Service is not available during the requested date range');
    }

    // 4. Check for overlapping existing bookings
    const overlappingBookings = await this.bookingRepository.findOverlappingBookings(
      serviceId,
      startDate,
      endDate
    );

    if (overlappingBookings.length > 0) {
      throw new Error('Service is already booked for the selected dates');
    }

    // 5. Calculate duration & total price
    const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
    const totalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    const totalPrice = totalDays * service.pricePerDay;

    // 6. Save booking
    const newBooking = await this.bookingRepository.create({
      userId,
      serviceId,
      startDate,
      endDate,
      totalDays,
      totalPrice,
      status: 'confirmed',
    });

    if (this.userRepository && this.emailProvider) {
      this.sendConfirmationEmail(userId, service.title, totalDays, totalPrice).catch((err) =>
        console.error('Email dispatch failed:', err)
      );
    }

    return newBooking;
  }

  private async sendConfirmationEmail(
    userId: string,
    serviceTitle: string,
    totalDays: number,
    totalPrice: number
  ): Promise<void> {
    const user = await this.userRepository!.findById(userId);
    if (user?.email) {
      await this.emailProvider!.sendEmail({
        to: user.email,
        subject: 'Booking Confirmation - Event Booking Platform',
        html: `
          <h2>Booking Confirmed!</h2>
          <p>Hello ${user.name},</p>
          <p>Your booking for <strong>${serviceTitle}</strong> has been confirmed successfully.</p>
          <p><strong>Duration:</strong> ${totalDays} day(s)</p>
          <p><strong>Total Amount Paid:</strong> $${totalPrice}</p>
        `,
      });
    }
  }

  async getUserBookings(userId: string): Promise<IBooking[]> {
    return this.bookingRepository.findUserBookings(userId);
  }

  async getAdminBookings(adminId: string): Promise<IBooking[]> {
    return this.bookingRepository.findAdminServiceBookings(adminId);
  }
}