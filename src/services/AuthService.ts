import { IUser } from "../domain/entities/User.js";
import { IHashProvider } from "../domain/providers/IHashProvider.js";
import { ITokenProvider } from "../domain/providers/ITokenProvider.js";
import { IUserRepository } from "../domain/repositories/IUserRepository.js";

export class AuthService {
  constructor(
    private userRepository: IUserRepository,
    private hashProvider: IHashProvider,
    private tokenProvider: ITokenProvider
  ) {}

  async registerUser(userData: Omit<IUser, 'id' | 'role'>): Promise<{ user: Omit<IUser, 'password'>; token: string }> {
    const existingUser = await this.userRepository.findByEmail(userData.email);
    if (existingUser) {
      throw new Error('User with this email already exists');
    }

    const hashedPassword = await this.hashProvider.hash(userData.password!);
    const newUser = await this.userRepository.create({
      ...userData,
      password: hashedPassword,
      role: 'user',
    });

    const token = this.tokenProvider.generateToken({ userId: newUser.id!, role: newUser.role });

    const { password, ...userWithoutPassword } = newUser;
    return { user: userWithoutPassword, token };
  }

  async login(email: string, password: string): Promise<{ user: Omit<IUser, 'password'>; token: string }> {
    const user = await this.userRepository.findByEmail(email);
    if (!user || !user.password) {
      throw new Error('Invalid email or password');
    }

    const isPasswordValid = await this.hashProvider.compare(password, user.password);
    if (!isPasswordValid) {
      throw new Error('Invalid email or password');
    }

    const token = this.tokenProvider.generateToken({ userId: user.id!, role: user.role });

    const { password: _, ...userWithoutPassword } = user;
    return { user: userWithoutPassword, token };
  }
}