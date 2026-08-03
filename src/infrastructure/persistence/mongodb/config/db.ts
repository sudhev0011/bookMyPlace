import mongoose from "mongoose";
import { logger } from "../../../Di/shared.di.js";

export async function connectDB(): Promise<void> {
  try {
    await mongoose.connect(process.env.MONGO_URI!);

    logger.info("MongoDB connected successfully.");
  } catch (error) {
    logger.fatal("Database connection failed.", error);

    process.exit(1);
  }
}
