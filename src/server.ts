import { AppDataSource } from './config/database';
import { env } from './config/env';
import { logger } from './config/logger';
import app from './app';

async function main(): Promise<void> {
  try {
    await AppDataSource.initialize();
    logger.info('Database connection established');
  } catch (err) {
    logger.error('Failed to connect to database', { err });
    process.exit(1);
  }

  const server = app.listen(env.PORT, () => {
    logger.info(`Server listening on port ${env.PORT} (${env.NODE_ENV})`);
  });

  const shutdown = (signal: string) => {
    logger.info(`${signal} received, shutting down gracefully`);
    server.close(() => {
      AppDataSource.destroy()
        .then(() => {
          logger.info('Database connection closed');
          process.exit(0);
        })
        .catch((err) => {
          logger.error('Error closing database connection', { err });
          process.exit(1);
        });
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  process.on('unhandledRejection', (reason: unknown, promise: Promise<unknown>) => {
    logger.error('Unhandled Rejection', { reason, promise });
    shutdown('unhandledRejection');
  });

  process.on('uncaughtException', (err: Error) => {
    logger.error('Uncaught Exception', { err: err.message, stack: err.stack });
    shutdown('uncaughtException');
  });
}

main();
