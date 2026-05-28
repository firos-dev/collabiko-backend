"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const database_1 = require("./config/database");
const env_1 = require("./config/env");
const logger_1 = require("./config/logger");
const app_1 = __importDefault(require("./app"));
async function main() {
    try {
        await database_1.AppDataSource.initialize();
        logger_1.logger.info('Database connection established');
    }
    catch (err) {
        logger_1.logger.error('Failed to connect to database', { err });
        process.exit(1);
    }
    const server = app_1.default.listen(env_1.env.PORT, () => {
        logger_1.logger.info(`Server listening on port ${env_1.env.PORT} (${env_1.env.NODE_ENV})`);
    });
    const shutdown = (signal) => {
        logger_1.logger.info(`${signal} received, shutting down gracefully`);
        server.close(() => {
            database_1.AppDataSource.destroy()
                .then(() => {
                logger_1.logger.info('Database connection closed');
                process.exit(0);
            })
                .catch((err) => {
                logger_1.logger.error('Error closing database connection', { err });
                process.exit(1);
            });
        });
    };
    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('unhandledRejection', (reason, promise) => {
        logger_1.logger.error('Unhandled Rejection', { reason, promise });
        shutdown('unhandledRejection');
    });
    process.on('uncaughtException', (err) => {
        logger_1.logger.error('Uncaught Exception', { err: err.message, stack: err.stack });
        shutdown('uncaughtException');
    });
}
main();
//# sourceMappingURL=server.js.map