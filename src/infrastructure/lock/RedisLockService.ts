import { randomUUID } from "crypto";
import {Redis} from "ioredis";
import { ILockService } from "../../domain/providers/ILockService.js";

export class RedisLockService implements ILockService {
  constructor(private readonly redis: Redis) {}

  async acquire(key: string, ttlMs: number): Promise<string | null> {
    const token = randomUUID();
    // SET key token NX PX ttlMs — atomic "set if not exists, with expiry"
    const result = await this.redis.set(key, token, "PX", ttlMs, "NX");
    return result === "OK" ? token : null;
  }

  async release(key: string, token: string): Promise<void> {
    // Only delete if the token still matches — avoids releasing a lock
    // that already expired and was re-acquired by a different request.
    const luaScript = `
      if redis.call("GET", KEYS[1]) == ARGV[1] then
        return redis.call("DEL", KEYS[1])
      else
        return 0
      end
    `;
    await this.redis.eval(luaScript, 1, key, token);
  }
}