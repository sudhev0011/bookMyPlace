import { IService } from "../../domain/entities/Service.js";
import { IServiceFilterQuery, IServiceRepository } from "../../domain/repositories/IServiceRepository.js";
import { BookingModel } from "../database/schemas/BookingSchema.js";
import { IServiceDocument, ServiceModel } from "../database/schemas/ServiceSchema.js";

export class MongoServiceRepository implements IServiceRepository {
  private mapToEntity(doc: IServiceDocument): IService {
    return {
      id: doc._id.toString(),
      title: doc.title,
      categoryId: doc.category.toString(),
      pricePerDay: doc.pricePerDay,
      description: doc.description,
      location: doc.location,
      availability: doc.availability,
      contactDetails: doc.contactDetails,
      createdBy: doc.createdBy.toString(),
      version: (doc as any).__v,
    };
  }

  async create(service: Omit<IService, 'id'>): Promise<IService> {
    const created = await ServiceModel.create({
      ...service,
      category: service.categoryId,
      createdBy: service.createdBy,
    });
    return this.mapToEntity(created);
  }

  async findById(id: string): Promise<IService | null> {
    const doc = await ServiceModel.findById(id);
    return doc ? this.mapToEntity(doc) : null;
  }

  async find(filter: IServiceFilterQuery): Promise<{ services: IService[]; total: number }> {
    const query: any = {};

    if (filter.search) {
      query.$or = [
        { title: { $regex: filter.search, $options: 'i' } },
        { description: { $regex: filter.search, $options: 'i' } },
      ];
    }

    if (filter.categoryId) query.category = filter.categoryId;
    if (filter.district) query['location.district'] = { $regex: filter.district, $options: 'i' };

    if (filter.minPrice !== undefined || filter.maxPrice !== undefined) {
      query.pricePerDay = {};
      if (filter.minPrice !== undefined) query.pricePerDay.$gte = filter.minPrice;
      if (filter.maxPrice !== undefined) query.pricePerDay.$lte = filter.maxPrice;
    }

    // Availability Window Filter
    if (filter.startDate && filter.endDate) {
      query.availability = {
        $elemMatch: {
          from: { $lte: filter.startDate },
          to: { $gte: filter.endDate },
        },
      };

      // Exclude services that have confirmed overlapping bookings
      const bookedServiceIds = await BookingModel.find({
        status: 'confirmed',
        $or: [{ startDate: { $lte: filter.endDate }, endDate: { $gte: filter.startDate } }],
      }).distinct('service');

      query._id = { $nin: bookedServiceIds };
    }

    const page = filter.page || 1;
    const limit = filter.limit || 10;
    const skip = (page - 1) * limit;

    const [docs, total] = await Promise.all([
      ServiceModel.find(query).skip(skip).limit(limit).exec(),
      ServiceModel.countDocuments(query),
    ]);

    return {
      services: docs.map((doc) => this.mapToEntity(doc)),
      total,
    };
  }

  async update(id: string, service: Partial<IService>): Promise<IService | null> {
    const doc = await ServiceModel.findByIdAndUpdate(id, service, { new: true });
    return doc ? this.mapToEntity(doc) : null;
  }

  async delete(id: string): Promise<boolean> {
    const result = await ServiceModel.findByIdAndDelete(id);
    return !!result;
  }

  async compareAndIncrementVersion(id: string, version: number): Promise<boolean> {
    const res = await ServiceModel.updateOne(
      { _id: id, __v: version },
      { $inc: { __v: 1 } }
    );
    return res.modifiedCount > 0;
  }
}