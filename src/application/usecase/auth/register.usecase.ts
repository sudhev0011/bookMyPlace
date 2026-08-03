import { randomUUID } from "crypto";
import { User } from "../../../domain/entities/User.js";
import { IUserRepository } from "../../../domain/repositories/IUserRepository.js";
import { IHashProvider } from "../../../domain/providers/IHashProvider.js";
import { ITokenProvider } from "../../../domain/providers/ITokenProvider.js";
import { ConflictError } from "../../../domain/errors/errors.js";
import { UserMapper } from "../../mappers/auth/user.mapper.js";
import { AuthResultDTO } from "../../dtos/auth/auth.dto.js";

export interface RegisterUserInput {
  name: string;
  email: string;
  password: string;
}

export class RegisterUserUseCase {
  constructor(
    private readonly userRepo: IUserRepository,
    private readonly hashProvider: IHashProvider,
    private readonly tokenProvider: ITokenProvider
  ) {}

  async execute(input: RegisterUserInput): Promise<AuthResultDTO> {
    const existing = await this.userRepo.findByEmail(input.email);
    if (existing) {
      throw new ConflictError();
    }

    const passwordHash = await this.hashProvider.hash(input.password);

    const newUser = User.create({
      id: randomUUID(), // placeholder — Mongo assigns the real id; see note below
      name: input.name,
      email: input.email,
      passwordHash,
    });

    const created = await this.userRepo.create(newUser);

    const payload = { userId: created.id, role: created.role };
    const accessToken = this.tokenProvider.generateAccessToken(payload);
    const refreshToken = this.tokenProvider.generateRefreshToken(payload);

    const withToken = created.withRefreshToken(refreshToken);
    await this.userRepo.update(created.id, withToken);

    return {
      user: UserMapper.toResponse(withToken),
      tokens: { accessToken, refreshToken },
    };
  }
}