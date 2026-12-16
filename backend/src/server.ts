import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { tenantMiddleware } from './middlewares/tenant.middleware.js';
import { errorHandler } from './middlewares/error.middleware.js';
import { apiRouter } from './routes/api.router.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const CORS_ORIGIN = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',')
  : ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:3002'];

// Security & Utility Middlewares
app.use(helmet());
app.use(
  cors({
    origin: CORS_ORIGIN,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Tenant-ID', 'X-Institution-ID'],
  })
);
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Tenant Context Middleware
app.use(tenantMiddleware);

// Root Status
app.get('/', (req, res) => {
  res.json({
    message: 'CAMCONX Multi-Tenant API Engine is Online',
    docs: '/api/v1/health',
  });
});

// Primary API Router
app.use('/api/v1', apiRouter);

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
