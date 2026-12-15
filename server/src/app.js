import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { rateLimit } from 'express-rate-limit';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';

import { env } from './config/env.js';
import healthRoutes from './routes/healthRoutes.js';
import {
  notFound,
  errorHandler,
} from './middleware/errorMiddleware.js';

const app = express();

// Security headers
app.use(helmet());

// Cross-origin configuration
app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,
  })
);

// Request parsing
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(cookieParser());

// General API rate limiting
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests. Please try again later.',
  },
});

app.use('/api', apiLimiter);

// Health endpoint
app.use('/api/health', healthRoutes);

// Authentication endpoints
app.use('/api/auth', authRoutes);

// User management endpoints
app.use('/api/users', userRoutes);

// 404 handling
app.use(notFound);

// Centralized error handling
app.use(errorHandler);

export default app;