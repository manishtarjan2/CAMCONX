import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { tenantMiddleware } from './middlewares/tenant.middleware.js';
import { apiRateLimiter } from './middlewares/rate-limit.middleware.js';
import { errorHandler } from './middlewares/error.middleware.js';
import { apiRouter } from './routes/api.router.js';

dotenv.config();

const app = express();
app.disable('x-powered-by');
app.set('etag', 'strong');

const PORT = process.env.PORT || 5000;
const CORS_ORIGIN = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map((origin) => origin.trim()).filter(Boolean)
  : ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:3002'];

// Security & Utility Middlewares
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);
app.use(
  cors({
    origin: CORS_ORIGIN,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Tenant-ID', 'X-Institution-ID'],
  })
);
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(express.json({ limit: '256kb' }));
app.use(express.urlencoded({ extended: true, limit: '256kb' }));

// Tenant Context & Rate Limiting
app.use(apiRateLimiter);
app.use(tenantMiddleware);

// Root Status
app.get('/', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json({
    message: 'CAMCONX Multi-Tenant API Engine is Online',
    docs: '/api/v1/health',
  });
});

// Primary API Router
app.use('/api/v1', apiRouter);

// Explicit 404 Handler for unmatched routes
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: 'API endpoint not found.',
  });
});

// Global Error Handler
app.use(errorHandler);

// Start HTTP Server only outside serverless environments (e.g. local dev / Node host)
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(`🚀 CAMCONX Backend Engine running on http://localhost:${PORT}`);
    console.log(`📡 Multi-Tenant Base API: http://localhost:${PORT}/api/v1`);
    console.log(`🩺 Health Endpoint: http://localhost:${PORT}/api/v1/health`);
    console.log(`====================================================`);
  });
}

export default app;
