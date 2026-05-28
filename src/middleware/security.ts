import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import hpp from 'hpp';
import { env } from '../config/env';

/**
 * SQL injection prevention: use TypeORM parameterized queries only.
 * Never concatenate or interpolate user input into raw SQL strings.
 * Use QueryBuilder with parameters or repository methods that accept objects.
 */

export const helmetMiddleware = helmet();

export const corsMiddleware = cors({
  origin: (origin, callback) => {
    if (!origin || env.ALLOWED_ORIGINS.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
});

export const rateLimitMiddleware = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
});

export const hppMiddleware = hpp();

/** Default body size limit: 10kb. Apply with express.json({ limit: '10kb' }) where app is created. */
