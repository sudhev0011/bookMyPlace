import { IUserRepository } from "../../../domain/repositories/IUserRepository.js";
import { IHashProvider } from "../../../domain/providers/IHashProvider.js";
import { ITokenProvider } from "../../../domain/providers/ITokenProvider.js";
import { NotFoundError, UserBlockedError, ValidationError } from "../../../domain/errors/errors.js";
import { UserMapper } from "../../mappers/auth/user.mapper.js";
import { AuthResultDTO, LoginInput } from "../../dtos/auth/auth.dto.js";


export class LoginUseCase {
  constructor(
    private readonly userRepo: IUserRepository,
    private readonly hashProvider: IHashProvider,
    private readonly tokenProvider: ITokenProvider
  ) {}

  async execute(input: LoginInput): Promise<AuthResultDTO> {
    const user = await this.userRepo.findByEmail(input.email);
    if (!user) {
      throw new NotFoundError();
    }

    const isValidPassword = await this.hashProvider.compare(
      input.password,
      user.passwordHash
    );
    if (!isValidPassword) {
      throw new ValidationError("Invalid Email or Password");
    }

    if (user.isBlocked) {
      throw new UserBlockedError();
    }

    const payload = { userId: user.id, role: user.role };
    const accessToken = this.tokenProvider.generateAccessToken(payload);
    const refreshToken = this.tokenProvider.generateRefreshToken(payload);

    const updated = user.withRefreshToken(refreshToken);
    await this.userRepo.update(user.id, updated);

    return {
      user: UserMapper.toResponse(updated),
      tokens: { accessToken, refreshToken },
    };
  }
}