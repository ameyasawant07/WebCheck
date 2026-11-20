import express, { Express } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { healthRouter } from './routes/health.js';
import { scanRouter } from './routes/scan.js';
import { historyRouter } from './routes/history.js';
import { reportRouter } from './routes/report.js';

dotenv.config();

export function createApp(): Express {
  const app = express();

  // Security Middleware
  app.use(
    helmet({
      contentSecurityPolicy: false, // allow local report rendering
    })
  );
  app.use(
    cors({
      origin: true,
      credentials: true,
    })
  );

  // Body Parsing
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // API Routes
  app.use('/api/health', healthRouter);
  app.use('/api/scan', scanRouter);
  app.use('/api/scans', historyRouter);
  app.use('/api/report', reportRouter);

  // Fallback 404 handler
  app.use((_req, res) => {
    res.status(404).json({
      error: 'Not Found',
      message: 'The requested API endpoint does not exist.',
    });
  });

  return app;
}
