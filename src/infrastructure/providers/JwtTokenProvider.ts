import jwt from 'jsonwebtoken';
import { ITokenPayload, ITokenProvider } from '../../domain/providers/ITokenProvider.js';

export class JwtTokenProvider implements ITokenProvider {
  constructor(private secretKey: string) {}

  generateToken(payload: ITokenPayload): string {
    return jwt.sign(payload, this.secretKey, { expiresIn: '7d' });
  }

  verifyToken(token: string): ITokenPayload | null {
    try {
      return jwt.verify(token, this.secretKey) as ITokenPayload;
    } catch {
      return null;
    }
  }
}