import { User } from "../../../domain/entities/User.js";
import { UserDocument } from "../mongodb/models/user.model.js";

export class UserMapper {
  static toDomain(doc: UserDocument): User {
    return User.fromPersistence({
      id: doc._id.toString(),
      name: doc.name,
      email: doc.email,
      passwordHash: doc.passwordHash,
      role: doc.role,
      isBlocked: doc.isBlocked,
      refreshToken: doc.refreshToken,
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
    });
  }

  static toPersistence(user: User) {
    return {
      name: user.name,
      email: user.email,
      passwordHash: user.passwordHash,
      role: user.role,
      isBlocked: user.isBlocked,
      refreshToken: user.refreshToken,
    };
  }
}