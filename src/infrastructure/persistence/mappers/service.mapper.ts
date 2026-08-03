import { Types } from "mongoose";
import { Service } from "../../../domain/entities/Service.js";
import { ServiceDocument } from "../mongodb/models/service.model.js";

export class ServiceMapper {
  static toDomain(doc: ServiceDocument): Service {
    return Service.fromPersistence({
      id: doc._id.toString(),
      title: doc.title,
      categoryId: doc.categoryId.toString(),
      description: doc.description,
      pricePerDay: doc.pricePerDay,
      location: doc.location,
      availability: doc.availability,
      contactInfo: doc.contactInfo,
      adminId: doc.adminId.toString(),
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
    });
  }

  static toPersistence(service: Service) {
    return {
      title: service.title,
      categoryId: new Types.ObjectId(service.categoryId),
      description: service.description,
      pricePerDay: service.pricePerDay,
      location: service.location,
      availability: service.availability,
      contactInfo: service.contactInfo,
      adminId: new Types.ObjectId(service.adminId),
    };
  }
}