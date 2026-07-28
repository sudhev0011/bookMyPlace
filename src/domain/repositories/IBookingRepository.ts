import { IBooking } from "../entities/Booking.js";

export interface IBookingRepository {
  create(booking: Omit<IBooking, 'id'>): Promise<IBooking>;
  findById(id: string): Promise<IBooking | null>;
  findUserBookings(userId: string): Promise<IBooking[]>;
  findOverlappingBookings(serviceId: string, startDate: Date, endDate: Date): Promise<IBooking[]>;
  findAdminServiceBookings(adminId:string):Promise<IBooking[]>
}