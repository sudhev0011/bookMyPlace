import { IUserRepository } from "../../../domain/repositories/IUserRepository.js";
import { LogoutInput } from "../../dtos/auth/auth.dto.js";


export class LogoutUseCase {
  constructor(private readonly userRepo: IUserRepository) {}

  async execute(input: LogoutInput): Promise<void> {
    const user = await this.userRepo.findById(input.userId);
    if (!user) return; // idempotent — nothing to log out

    const updated = user.withRefreshToken(null);
    await this.userRepo.update(user.id, updated);
  }
}