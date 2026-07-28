import { IUser } from "../../domain/entities/User.js";
import { IUserRepository } from "../../domain/repositories/IUserRepository.js";
import { IUserDocument, UserModel } from "../database/schemas/UserSchema.js";

export class MongoUserRepository implements IUserRepository {
  private mapToEntity(doc: IUserDocument): IUser {
    return {
      id: doc._id.toString(),
      name: doc.name,
      email: doc.email,
      password: doc.password,
      role: doc.role,
    };
  }

  async create(user: Omit<IUser, 'id'>): Promise<IUser> {
    const created = await UserModel.create(user);
    return this.mapToEntity(created);
  }

  async findById(id: string): Promise<IUser | null> {
    const doc = await UserModel.findById(id);
    return doc ? this.mapToEntity(doc) : null;
  }

  async findByEmail(email: string): Promise<IUser | null> {
    const doc = await UserModel.findOne({ email });
    return doc ? this.mapToEntity(doc) : null;
  }

  async update(id: string, user: Partial<IUser>): Promise<IUser | null> {
    const doc = await UserModel.findByIdAndUpdate(id, user, { new: true });
    return doc ? this.mapToEntity(doc) : null;
  }
}