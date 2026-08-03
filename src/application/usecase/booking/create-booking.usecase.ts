import { randomUUID } from "crypto";
import { Booking } from "../../../domain/entities/Booking.js";
import { IBookingRepository } from "../../../domain/repositories/IBookingRepository.js";
import { IServiceRepository } from "../../../domain/repositories/IServiceRepository.js";
import { IUserRepository } from "../../../domain/repositories/IUserRepository.js";
import { ILockService } from "../../../domain/providers/ILockService.js";
import { NotFoundError, UserBlockedError,ServiceUnavailableError, ConflictError } from "../../../domain/errors/errors.js";

export interface CreateBookingInput {
  userId: string;
  serviceId: string;
  fromDate: Date;
  toDate: Date;
}



const LOCK_TTL_MS = 10_000;

export class CreateBookingUseCase {
  constructor(
    private readonly bookingRepo: IBookingRepository,
    private readonly serviceRepo: IServiceRepository,
    private readonly userRepo: IUserRepository,
    private readonly lockService: ILockService
  ) {}

  async execute(input: CreateBookingInput): Promise<Booking> {
    const lockKey = `booking-lock:service:${input.serviceId}`;
    const token = await this.lockService.acquire(lockKey, LOCK_TTL_MS);

    if (!token) {
      throw new ConflictError();
    }

    try {
      return await this.createBooking(input);
    } finally {
      await this.lockService.release(lockKey, token);
    }
  }

  private async createBooking(input: CreateBookingInput): Promise<Booking> {
    const user = await this.userRepo.findById(input.userId);
    if (!user) throw new NotFoundError("User not found");
    if (user.isBlocked) throw new UserBlockedError("Your account is blocked from making bookings");

    const service = await this.serviceRepo.findById(input.serviceId);
    if (!service) throw new NotFoundError("Service not found");

    const requestedDates = this.enumerateDates(input.fromDate, input.toDate);

    const scheduleBlocked = requestedDates.filter((d) => !service.isAvailableOn(d));

    const overlapping = await this.bookingRepo.findOverlapping(
      input.serviceId,
      input.fromDate,
      input.toDate
    );
    const overlapBlocked = requestedDates.filter((d) =>
      overlapping.some(
        (b) => d >= this.startOfDay(b.fromDate) && d < this.startOfDay(b.toDate)
      )
    );

    const blockedDates = this.dedupeDates([...scheduleBlocked, ...overlapBlocked]);
    if (blockedDates.length > 0) {
      throw new ServiceUnavailableError();
    }

    const totalPrice = service.calculatePrice(input.fromDate, input.toDate);

    const booking = Booking.create({
      id: randomUUID(),
      userId: input.userId,
      serviceId: input.serviceId,
      adminId: service.adminId,
      fromDate: input.fromDate,
      toDate: input.toDate,
      totalPrice,
    });

    return this.bookingRepo.create(booking);
  }

  private enumerateDates(fromDate: Date, toDate: Date): Date[] {
    const dates: Date[] = [];
    const cursor = this.startOfDay(fromDate);
    const end = this.startOfDay(toDate);
    while (cursor < end) {
      dates.push(new Date(cursor));
      cursor.setDate(cursor.getDate() + 1);
    }
    return dates;
  }

  private startOfDay(date: Date): Date {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d;
  }

  private dedupeDates(dates: Date[]): Date[] {
    const seen = new Set<string>();
    return dates.filter((d) => {
      const key = d.toDateString();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }
}