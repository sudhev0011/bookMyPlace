import { Types } from "mongoose";
import { Booking } from "../../../../domain/entities/Booking.js";
import { IBookingRepository } from "../../../../domain/repositories/IBookingRepository.js";
import { BookingModel, BookingDocument } from "../models/booking.model.js";
import { BookingMapper } from "../../mappers/booking.mapper.js";
import { BaseMongoRepository } from "./base.repository.js";

export class BookingRepository
  extends BaseMongoRepository<Booking, BookingDocument>
  implements IBookingRepository
{
  constructor() {
    super(BookingModel);
  }

  protected toDomain(doc: BookingDocument): Booking {
    return BookingMapper.toDomain(doc);
  }

  protected toPersistence(entity: Booking): Partial<BookingDocument> {
    return BookingMapper.toPersistence(entity);
  }

  async findByUserId(userId: string): Promise<Booking[]> {
    if (!Types.ObjectId.isValid(userId)) return [];

    const docs = await BookingModel.find({
      userId: new Types.ObjectId(userId),
    }).exec();

    return docs.map((doc) => this.toDomain(doc));
  }

  async findByAdminId(adminId: string): Promise<Booking[]> {
    if (!Types.ObjectId.isValid(adminId)) return [];

    const docs = await BookingModel.find({
      adminId: new Types.ObjectId(adminId),
    }).exec();

    return docs.map((doc) => this.toDomain(doc));
  }

  async findByServiceId(serviceId: string): Promise<Booking[]> {
    if (!Types.ObjectId.isValid(serviceId)) return [];

    const docs = await BookingModel.find({
      serviceId: new Types.ObjectId(serviceId),
    }).exec();

    return docs.map((doc) => this.toDomain(doc));
  }

  async findOverlapping(
    serviceId: string,
    fromDate: Date,
    toDate: Date
  ): Promise<Booking[]> {
    if (!Types.ObjectId.isValid(serviceId)) return [];

    const docs = await BookingModel.find({
      serviceId: new Types.ObjectId(serviceId),
      status: { $ne: "cancelled" },
      fromDate: { $lt: toDate },
      toDate: { $gt: fromDate },
    }).exec();

    return docs.map((doc) => this.toDomain(doc));
  }
}