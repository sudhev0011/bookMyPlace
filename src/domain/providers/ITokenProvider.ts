export interface ITokenPayload {
  userId: string;
  role: "user" | "admin";
}

export interface ITokenProvider {
  generateAccessToken(payload: ITokenPayload): string;
  generateRefreshToken(payload: ITokenPayload): string;
  verifyAccessToken(token: string): ITokenPayload | null;
  verifyRefreshToken(token: string): ITokenPayload | null;
}