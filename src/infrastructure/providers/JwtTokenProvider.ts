import jwt, { SignOptions } from "jsonwebtoken";
import { ITokenPayload, ITokenProvider } from "../../domain/providers/ITokenProvider.js";

export interface JwtTokenConfig {
  accessSecret: string;
  refreshSecret: string;
  accessExpiresIn?: string; 
  refreshExpiresIn?: string;
}

export class JwtTokenProvider implements ITokenProvider {
  private readonly accessSecret: string;
  private readonly refreshSecret: string;
  private readonly accessExpiresIn: string;
  private readonly refreshExpiresIn: string;

  constructor(config: JwtTokenConfig) {
    this.accessSecret = config.accessSecret;
    this.refreshSecret = config.refreshSecret;
    this.accessExpiresIn = config.accessExpiresIn ?? "15m";
    this.refreshExpiresIn = config.refreshExpiresIn ?? "7d";
  }

  generateAccessToken(payload: ITokenPayload): string {
    return jwt.sign(payload, this.accessSecret, {
      expiresIn: this.accessExpiresIn,
    } as SignOptions);
  }

  generateRefreshToken(payload: ITokenPayload): string {
    return jwt.sign(payload, this.refreshSecret, {
      expiresIn: this.refreshExpiresIn,
    } as SignOptions);
  }

  verifyAccessToken(token: string): ITokenPayload | null {
    try {
      return jwt.verify(token, this.accessSecret) as ITokenPayload;
    } catch {
      return null;
    }
  }

  verifyRefreshToken(token: string): ITokenPayload | null {
    try {
      return jwt.verify(token, this.refreshSecret) as ITokenPayload;
    } catch {
      return null;
    }
  }
}