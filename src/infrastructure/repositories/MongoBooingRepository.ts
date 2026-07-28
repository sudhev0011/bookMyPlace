import { IBooking } from "../../domain/entities/Booking.js";
import { IBookingRepository } from "../../domain/repositories/IBookingRepository.js";
import { BookingModel, IBookingDocument } from "../database/schemas/BookingSchema.js";
import { ServiceModel } from "../database/schemas/ServiceSchema.js";

export class MongoBookingRepository implements IBookingRepository {
  private mapToEntity(doc: IBookingDocument): IBooking {
    return {
      id: doc._id.toString(),
      userId: doc.user.toString(),
      serviceId: doc.service.toString(),
      startDate: doc.startDate,
      endDate: doc.endDate,
      totalDays: doc.totalDays,
      totalPrice: doc.totalPrice,
      status: doc.status,
    };
  }

  async create(booking: Omit<IBooking, 'id'>): Promise<IBooking> {
    const created = await BookingModel.create({
      ...booking,
      user: booking.userId,
      service: booking.serviceId,
    });
    return this.mapToEntity(created);
  }

  async findById(id: string): Promise<IBooking | null> {
    const doc = await BookingModel.findById(id);
    return doc ? this.mapToEntity(doc) : null;
  }

  async findUserBookings(userId: string): Promise<IBooking[]> {
    const docs = await BookingModel.find({ user: userId }).sort({ createdAt: -1 });
    return docs.map((doc) => this.mapToEntity(doc));
  }

  async findOverlappingBookings(serviceId: string, startDate: Date, endDate: Date): Promise<IBooking[]> {
    const docs = await BookingModel.find({
      service: serviceId,
      status: 'confirmed',
      $or: [{ startDate: { $lte: endDate }, endDate: { $gte: startDate } }],
    });
    return docs.map((doc) => this.mapToEntity(doc));
  }

  async findAdminServiceBookings(adminId: string): Promise<IBooking[]> {
    // 1. Get all service IDs created by this admin
    const adminServices = await ServiceModel.find({ createdBy: adminId }).distinct('_id');

    // 2. Find all bookings corresponding to those service IDs
    const docs = await BookingModel.find({ service: { $in: adminServices } }).sort({ createdAt: -1 });

    return docs.map((doc) => this.mapToEntity(doc));
  }
}