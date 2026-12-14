import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { getEnvConfig } from './config/env.js';
import apiRoutes from './routes/index.js';
import {
  errorHandler,
  notFoundHandler,
} from './middleware/error.middleware.js';

export function createApp() {
  const app = express();
  const { clientOrigins } = getEnvConfig();

  app.use(helmet());
  app.use(
    cors({
      origin(origin, callback) {
        // Allow requests with no origin (e.g., Postman, curl, mobile clients)
        if (!origin || clientOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(new Error(`Origin ${origin} not allowed by CORS`));
      },
      credentials: true,
    })
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());

  app.use('/api', apiRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

export default createApp;
