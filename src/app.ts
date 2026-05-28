import 'reflect-metadata';
import express from 'express';
import morgan from 'morgan';
import { logger } from './config/logger';
import {
  helmetMiddleware,
  corsMiddleware,
  rateLimitMiddleware,
  hppMiddleware,
} from './middleware/security';
import { errorHandler } from './middleware/errorHandler';
import { notFound } from './middleware/notFound';
import { routes } from './routes';
import { authRoutes } from './routes/auth';
import { contactRoutes } from './routes/contact';
import { influencerRoutes } from './routes/influencers';
import { campaignRoutes } from './routes/campaigns';
import { notificationRoutes } from './routes/notifications';
import { messageRoutes } from './routes/messages';
import { brandRoutes } from './routes/brands';

/**
 * Morgan: do not log request body to avoid password_hash or tokens in logs.
 * Use default format (method, url, status, response time) only.
 */
const morganStream = {
  write: (text: string) => logger.info(text.trim()),
};

const app = express();

app.use(helmetMiddleware);
app.use(corsMiddleware);
app.use(rateLimitMiddleware);
app.use(hppMiddleware);
app.use(express.json({ limit: '10kb' }));
app.use(morgan('combined', { stream: morganStream }));

app.use('/api', routes);
app.use('/api/auth', authRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/influencers', influencerRoutes);
app.use('/api/campaigns', campaignRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/brands', brandRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
