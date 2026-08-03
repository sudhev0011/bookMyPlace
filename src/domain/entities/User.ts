export type UserRole = "user" | "admin";

export class User {
  private constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly email: string,
    public readonly passwordHash: string,
    public readonly role: UserRole,
    public readonly isBlocked: boolean,
    public readonly refreshToken: string | null,
    public readonly createdAt: Date,
    public readonly updatedAt: Date
  ) {}

  /** Reconstruct from DB data (repository layer). */
  static fromPersistence(data: {
    id: string;
    name: string;
    email: string;
    passwordHash: string;
    role: UserRole;
    isBlocked: boolean;
    refreshToken: string | null;
    createdAt: Date;
    updatedAt: Date;
  }): User {
    return new User(
      data.id,
      data.name,
      data.email,
      data.passwordHash,
      data.role,
      data.isBlocked,
      data.refreshToken,
      data.createdAt,
      data.updatedAt
    );
  }

  /** Create a brand-new user (registration use case). */
  static create(data: {
    id: string;
    name: string;
    email: string;
    passwordHash: string;
    role?: UserRole;
  }): User {
    const name = data.name.trim();
    const email = data.email.trim().toLowerCase();

    if (name.length < 2) {
      throw new Error("Name must be at least 2 characters long");
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error("Invalid email address");
    }

    const now = new Date();

    return new User(
      data.id,
      name,
      email,
      data.passwordHash,
      data.role ?? "user",
      false,
      null,
      now,
      now
    );
  }

  // ---- Behavior ----
  // Fields are readonly, so state changes return a new User instance
  // instead of mutating this one.

  block(): User {
    if (this.isBlocked) throw new Error("User is already blocked");
    return new User(
      this.id, this.name, this.email, this.passwordHash, this.role,
      true, this.refreshToken, this.createdAt, new Date()
    );
  }

  unblock(): User {
    if (!this.isBlocked) throw new Error("User is not blocked");
    return new User(
      this.id, this.name, this.email, this.passwordHash, this.role,
      false, this.refreshToken, this.createdAt, new Date()
    );
  }

  withRefreshToken(token: string | null): User {
    return new User(
      this.id, this.name, this.email, this.passwordHash, this.role,
      this.isBlocked, token, this.createdAt, new Date()
    );
  }

  isAdmin(): boolean {
    return this.role === "admin";
  }
}