export interface ILockService {
  acquire(key: string, ttlMs: number): Promise<string | null>;

  release(key: string, token: string): Promise<void>;
}
