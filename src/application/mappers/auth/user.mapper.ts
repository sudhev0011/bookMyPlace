import { User } from "../../../domain/entities/User.js";
import { UserResponseDTO } from "../../dtos/auth/auth.dto.js";

export class UserMapper {
  static toResponse(user: User): UserResponseDTO {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      isBlocked: user.isBlocked,
    };
  }
}
