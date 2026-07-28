import dotenv from "dotenv";
dotenv.config();
import { connectDB } from "./config/db.js";
import { logger } from "./di/shared.di.js";
import { createApp } from "./app.js";

const app = createApp();


const PORT = Number(process.env.PORT) || 5000;

async function bootstrap() {
  await connectDB();

  app.listen(PORT, () => {
    logger.info(`Server started on port ${PORT}`);
  });
}

bootstrap();