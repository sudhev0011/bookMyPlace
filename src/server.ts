import dotenv from "dotenv";
dotenv.config();
import { connectDB } from "./infrastructure/persistence/mongodb/config/db.js";
import { createApp } from "./app.js";
import { logger } from "./infrastructure/Di/shared.di.js";

const app = createApp();

const PORT = Number(process.env.PORT) || 5000;

async function bootstrap() {
  await connectDB();

  app.listen(PORT, () => {
    logger.info(`Server started on port ${PORT}`);
  });
}

bootstrap();
