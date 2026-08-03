import { Model, Document, Types } from "mongoose";
import { IBaseRepository } from "../../../../domain/repositories/IBaseRepository.js";

export abstract class BaseMongoRepository<TEntity, TDoc extends Document>
  implements IBaseRepository<TEntity>
{
  protected constructor(protected readonly model: Model<TDoc>) {}

  protected abstract toDomain(doc: TDoc): TEntity;
  protected abstract toPersistence(entity: TEntity): Partial<TDoc>;

  async create(entity: TEntity): Promise<TEntity> {
    const doc = await this.model.create(this.toPersistence(entity));
    return this.toDomain(doc);
  }

  async findById(id: string): Promise<TEntity | null> {
    if (!Types.ObjectId.isValid(id)) return null;
    const doc = await this.model.findById(id).exec();
    return doc ? this.toDomain(doc) : null;
  }

  async update(id: string, entity: TEntity): Promise<TEntity | null> {
    if (!Types.ObjectId.isValid(id)) return null;
    const doc = await this.model
      .findByIdAndUpdate(id, { $set: this.toPersistence(entity) }, { new: true, runValidators: true })
      .exec();
    return doc ? this.toDomain(doc) : null;
  }

  async delete(id: string): Promise<boolean> {
    if (!Types.ObjectId.isValid(id)) return false;
    const result = await this.model.findByIdAndDelete(id).exec();
    return result !== null;
  }

  async findAll(): Promise<TEntity[]> {
    const docs = await this.model.find().exec();
    return docs.map((doc) => this.toDomain(doc));
  }
}