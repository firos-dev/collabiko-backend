"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppError = void 0;
exports.errorHandler = errorHandler;
const env_1 = require("../config/env");
const logger_1 = require("../config/logger");
class AppError extends Error {
    statusCode;
    isOperational;
    constructor(message, statusCode = 500, isOperational = true) {
        super(message);
        this.statusCode = statusCode;
        this.isOperational = isOperational;
        Object.setPrototypeOf(this, AppError.prototype);
        Error.captureStackTrace(this, this.constructor);
    }
}
exports.AppError = AppError;
function errorHandler(err, _req, res, _next) {
    const statusCode = err instanceof AppError ? err.statusCode : 500;
    const message = err.message || 'Internal Server Error';
    if (statusCode >= 500) {
        logger_1.logger.error({ err, message: err.message, stack: err.stack });
    }
    const payload = {
        success: false,
        message,
    };
    if (env_1.env.NODE_ENV !== 'production' && err.stack) {
        payload.stack = err.stack;
    }
    res.status(statusCode).json(payload);
}
//# sourceMappingURL=errorHandler.js.map