import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './utils/config.js';
import { ApiError } from './utils/ApiError.js';
import apiRoutes from './routes/index.js';
import audioRoutes from './routes/audioRoutes.js';
import { apiLimiter } from './middleware/rateLimiter.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  if (config.trustProxy) app.set('trust proxy', 1);

  // cross-origin so the frontend can load audio when deployed separately
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || config.corsOrigins.includes(origin) || config.corsOrigins.includes('*')) {
          return callback(null, true);
        }
        return callback(new ApiError(403, 'CORS_FORBIDDEN', `Origin ${origin} is not allowed.`));
      },
      methods: ['GET', 'POST'],
      allowedHeaders: ['Content-Type'],
    }),
  );

  app.use(express.json({ limit: '10kb' }));

  app.use('/api', apiLimiter, apiRoutes);
  app.use('/audio', apiLimiter, audioRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
