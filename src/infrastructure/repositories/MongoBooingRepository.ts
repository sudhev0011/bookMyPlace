import { IBooking } from "../../domain/entities/Booking.js";
import { IBookingRepository } from "../../domain/repositories/IBookingRepository.js";
import { BookingModel, IBookingDocument } from "../database/schemas/BookingSchema.js";
import { ServiceModel } from "../database/schemas/ServiceSchema.js";

export class MongoBookingRepository implements IBookingRepository {
  private mapToEntity(doc: any): IBooking {
    return {
      id: doc._id.toString(),
      userId: doc.user && doc.user._id ? doc.user._id.toString() : doc.user.toString(),
      serviceId: doc.service && doc.service._id ? doc.service._id.toString() : doc.service.toString(),
      startDate: doc.startDate,
      endDate: doc.endDate,
      totalDays: doc.totalDays,
      totalPrice: doc.totalPrice,
      status: doc.status,
      createdAt: doc.createdAt,
      service: doc.service && doc.service.title ? {
        id: doc.service._id.toString(),
        title: doc.service.title,
        pricePerDay: doc.service.pricePerDay,
        location: doc.service.location,
        contactDetails: doc.service.contactDetails,
      } : undefined,
      user: doc.user && doc.user.name ? {
        id: doc.user._id.toString(),
        name: doc.user.name,
        email: doc.user.email,
      } : undefined,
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
    const docs = await BookingModel.find({ user: userId }).populate('service').sort({ createdAt: -1 });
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
    const docs = await BookingModel.find({ service: { $in: adminServices } })
      .populate('service')
      .populate('user')
      .sort({ createdAt: -1 });

    return docs.map((doc) => this.mapToEntity(doc));
  }
}