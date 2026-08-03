import { Types } from "mongoose";
import { Booking } from "../../../domain/entities/Booking.js";
import { BookingDocument } from "../mongodb/models/booking.model.js";

export class BookingMapper {
  static toDomain(doc: BookingDocument): Booking {
    return Booking.fromPersistence({
      id: doc._id.toString(),
      userId: doc.userId.toString(),
      serviceId: doc.serviceId.toString(),
      adminId: doc.adminId.toString(),
      fromDate: doc.fromDate,
      toDate: doc.toDate,
      totalPrice: doc.totalPrice,
      status: doc.status,
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
    });
  }

  static toPersistence(booking: Booking) {
    return {
      userId: new Types.ObjectId(booking.userId),
      serviceId: new Types.ObjectId(booking.serviceId),
      adminId: new Types.ObjectId(booking.adminId),
      fromDate: booking.fromDate,
      toDate: booking.toDate,
      totalPrice: booking.totalPrice,
      status: booking.status,
    };
  }
}