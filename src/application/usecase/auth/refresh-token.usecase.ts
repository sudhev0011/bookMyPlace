import { IUserRepository } from "../../../domain/repositories/IUserRepository.js";
import { ITokenProvider } from "../../../domain/providers/ITokenProvider.js";
import { InvalidRefreshTokenError, UserBlockedError } from "../../../domain/errors/errors.js";
import { AuthTokensDTO, RefreshTokenInput } from "../../dtos/auth/auth.dto.js";

export class RefreshTokenUseCase {
  constructor(
    private readonly userRepo: IUserRepository,
    private readonly tokenProvider: ITokenProvider
  ) {}

  async execute(input: RefreshTokenInput): Promise<AuthTokensDTO> {
    const payload = this.tokenProvider.verifyRefreshToken(input.refreshToken);
    if (!payload) {
      throw new InvalidRefreshTokenError();
    }

    const user = await this.userRepo.findById(payload.userId);
    if (!user) {
      throw new InvalidRefreshTokenError();
    }

    if (user.isBlocked) {
      throw new UserBlockedError();
    }

    // Rotation check: the incoming token must be the one currently on record.
    // A mismatch means it was already rotated away (stale token reused) or
    // revoked (e.g. logout) — either way, treat it as invalid.
    if (user.refreshToken !== input.refreshToken) {
      throw new InvalidRefreshTokenError();
    }

    const newPayload = { userId: user.id, role: user.role };
    const accessToken = this.tokenProvider.generateAccessToken(newPayload);
    const newRefreshToken = this.tokenProvider.generateRefreshToken(newPayload);

    const updated = user.withRefreshToken(newRefreshToken);
    await this.userRepo.update(user.id, updated);

    return { accessToken, refreshToken: newRefreshToken };
  }
}