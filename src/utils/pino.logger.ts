import pino, { Logger } from "pino";
import { ILogger } from "../contracts/logger/logger.interface.js";

export class PinoLogger implements ILogger {
  private readonly logger: Logger;

  constructor() {
    this.logger = pino({
      level: process.env.LOG_LEVEL || "info",

      transport:
        process.env.NODE_ENV !== "production"
          ? {
              target: "pino-pretty",
              options: {
                colorize: true,
                translateTime: "SYS:standard",
                ignore: "pid,hostname",
              },
            }
          : undefined,
    });
  }

  info(message: string, meta?: unknown): void {
    this.logger.info(meta, message);
  }

  warn(message: string, meta?: unknown): void {
    this.logger.warn(meta, message);
  }

  error(message: string, meta?: unknown): void {
    this.logger.error(meta, message);
  }

  debug(message: string, meta?: unknown): void {
    this.logger.debug(meta, message);
  }

  fatal(message: string, meta?: unknown): void {
    this.logger.fatal(meta, message);
  }
}