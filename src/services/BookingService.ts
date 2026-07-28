import { IBooking } from "../domain/entities/Booking.js";
import { IBookingRepository } from "../domain/repositories/IBookingRepository.js";
import { IServiceRepository } from "../domain/repositories/IServiceRepository.js";
import { IUserRepository } from "../domain/repositories/IUserRepository.js";
import { IEmailProvider } from "../domain/providers/IEmailProvider.js";
import { logger } from "../di/shared.di.js";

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

    if (startDate >= endDate) {
      throw new Error('End date must be after start date');
    }

    const service = await this.serviceRepository.findById(serviceId);
    if (!service) {
      throw new Error('Service not found');
    }

    const isWithinAvailability = service.availability.some(
      (window) => startDate >= window.from && endDate <= window.to
    );

    if (!isWithinAvailability) {
      throw new Error('Service is not available during the requested date range');
    }

    const overlappingBookings = await this.bookingRepository.findOverlappingBookings(
      serviceId,
      startDate,
      endDate
    );

    if (overlappingBookings.length > 0) {
      throw new Error('Service is already booked for the selected dates');
    }

    if (service.version !== undefined) {
      const success = await this.serviceRepository.compareAndIncrementVersion(service.id!, service.version);
      if (!success) {
        throw new Error('Service is currently being booked by another customer. Please try again.');
      }
    }

    const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
    const totalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    const totalPrice = totalDays * service.pricePerDay;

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
        logger.error('Email dispatch failed:', err)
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