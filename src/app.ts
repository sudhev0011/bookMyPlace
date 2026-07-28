// src/app.ts
import express, { Application } from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import YAML from 'yamljs';
import path from 'path';
import { createContainer } from './infrastructure/Di/container.js';
import { createRouter } from './presentation/routes/index.js';
import { errorHandler } from './presentation/middlewares/ErrorHandler.js';


export function createApp(): Application {
  const app = express();

  // 1. Global Middlewares
  app.use(express.json());
  app.use(cookieParser());
  app.use(
    cors({
      origin: process.env.CLIENT_URL || 'http://localhost:5173',
      credentials: true,
    })
  );

  // 2. Swagger Documentation
  try {
    const swaggerDocument = YAML.load(path.join(__dirname, '../swagger.yaml'));
    app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
  } catch (err) {
    console.warn('Swagger YAML file not found or invalid, skipping /api-docs route.');
  }

  // 3. Initialize Container & Mount Routes
  const container = createContainer();
  app.use('/api', createRouter(container));

  // 4. Global Error Handler (must be registered last)
  app.use(errorHandler);

  return app;
}