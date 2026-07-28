export interface ITokenPayload {
  userId: string;
  role: 'user' | 'admin';
}

export interface ITokenProvider {
  generateToken(payload: ITokenPayload): string;
  verifyToken(token: string): ITokenPayload | null;
}