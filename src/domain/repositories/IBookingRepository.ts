import { Booking } from "../entities/Booking.js";
import { IBaseRepository } from "./IBaseRepository.js";

export interface IBookingRepository extends IBaseRepository<Booking> {
  findByUserId(userId: string): Promise<Booking[]>;
  findByAdminId(adminId: string): Promise<Booking[]>;
  findByServiceId(serviceId: string): Promise<Booking[]>;
  findOverlapping(
    serviceId: string,
    fromDate: Date,
    toDate: Date
  ): Promise<Booking[]>;
}