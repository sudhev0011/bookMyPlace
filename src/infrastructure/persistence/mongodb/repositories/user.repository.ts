import { User } from "../../../../domain/entities/User.js";
import { IUserRepository } from "../../../../domain/repositories/IUserRepository.js";
import { UserModel, UserDocument } from "../models/user.model.js";
import { UserMapper } from "../../mappers/user.mapper.js";
import { BaseMongoRepository } from "./base.repository.js";

export class UserRepository
  extends BaseMongoRepository<User, UserDocument>
  implements IUserRepository
{
  constructor() {
    super(UserModel);
  }

  protected toDomain(doc: UserDocument): User {
    return UserMapper.toDomain(doc);
  }

  protected toPersistence(entity: User): Partial<UserDocument> {
    return UserMapper.toPersistence(entity);
  }

  async findByEmail(email: string): Promise<User | null> {
    const doc = await UserModel.findOne({
      email: email.trim().toLowerCase(),
    }).exec();

    return doc ? this.toDomain(doc) : null;
  }
}