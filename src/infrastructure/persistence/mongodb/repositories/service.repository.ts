import { QueryFilter, SortOrder, Types } from "mongoose";
import { Service } from "../../../../domain/entities/Service.js";
import {
  IServiceRepository,
  ServiceFilters,
  ServiceSortBy,
} from "../../../../domain/repositories/IServiceRepository.js";
import {
  Pagination,
  PaginatedResult,
} from "../../../../domain/repositories/shared/pagination.js";
import { ServiceModel, ServiceDocument } from "../models/service.model.js";
import { ServiceMapper } from "../../mappers/service.mapper.js";
import { BaseMongoRepository } from "./base.repository.js";

export class ServiceRepository
  extends BaseMongoRepository<Service, ServiceDocument>
  implements IServiceRepository
{
  constructor() {
    super(ServiceModel);
  }

  protected toDomain(doc: ServiceDocument): Service {
    return ServiceMapper.toDomain(doc);
  }

  protected toPersistence(entity: Service): Partial<ServiceDocument> {
    return ServiceMapper.toPersistence(entity);
  }

  async findWithFilters(
    filters: ServiceFilters,
    pagination: Pagination & { sortBy?: ServiceSortBy },
  ): Promise<PaginatedResult<Service>> {
    const andConditions: QueryFilter<ServiceDocument>[] = [];
    const query: QueryFilter<ServiceDocument> = {};

    if (filters.categoryId) {
      query.categoryId = new Types.ObjectId(filters.categoryId);
    }
    if (filters.adminId) {
      query.adminId = new Types.ObjectId(filters.adminId);
    }
    if (filters.city) {
      query["location.city"] = new RegExp(`^${filters.city}$`, "i");
    }
    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      query.pricePerDay = {};
      if (filters.minPrice !== undefined)
        query.pricePerDay.$gte = filters.minPrice;
      if (filters.maxPrice !== undefined)
        query.pricePerDay.$lte = filters.maxPrice;
    }
    if (filters.keyword) {
      const regex = new RegExp(filters.keyword, "i");
      andConditions.push({ $or: [{ title: regex }, { description: regex }] });
    }

    if (filters.availableOn) {
      const dayStart = new Date(filters.availableOn);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(dayStart);
      dayEnd.setDate(dayEnd.getDate() + 1);

      const dayName = filters.availableOn.toLocaleDateString("en-US", {
        weekday: "short",
      });

      // Not blacked out on this day...
      andConditions.push({
        "availability.blackoutDates": {
          $not: { $elemMatch: { $gte: dayStart, $lt: dayEnd } },
        },
      } as QueryFilter<ServiceDocument>);

      // ...and either always-available, or this weekday is an operating day.
      andConditions.push({
        $or: [
          { "availability.isAlwaysAvailable": true },
          { "availability.operatingDays": dayName },
        ],
      });
    }

    if (andConditions.length > 0) {
      query.$and = andConditions;
    }

    const { page, limit, sortBy, sortOrder } = pagination;
    const sort: Record<string, SortOrder> = {
      [sortBy ?? "createdAt"]: sortOrder === "asc" ? 1 : -1,
    };

    const [docs, total] = await Promise.all([
      this.model
        .find(query)
        .sort(sort)
        .skip((page - 1) * limit)
        .limit(limit)
        .exec(),
      this.model.countDocuments(query).exec(),
    ]);

    return {
      items: docs.map((doc) => this.toDomain(doc)),
      total,
      page,
      limit,
    };
  }

  async findByAdminId(adminId: string): Promise<Service[]> {
    if (!Types.ObjectId.isValid(adminId)) return [];

    const docs = await this.model
      .find({ adminId: new Types.ObjectId(adminId) })
      .exec();
    return docs.map((doc) => this.toDomain(doc));
  }
}
