"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.hppMiddleware = exports.rateLimitMiddleware = exports.corsMiddleware = exports.helmetMiddleware = void 0;
const helmet_1 = __importDefault(require("helmet"));
const cors_1 = __importDefault(require("cors"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const hpp_1 = __importDefault(require("hpp"));
const env_1 = require("../config/env");
/**
 * SQL injection prevention: use TypeORM parameterized queries only.
 * Never concatenate or interpolate user input into raw SQL strings.
 * Use QueryBuilder with parameters or repository methods that accept objects.
 */
exports.helmetMiddleware = (0, helmet_1.default)();
exports.corsMiddleware = (0, cors_1.default)({
    origin: (origin, callback) => {
        if (!origin || env_1.env.ALLOWED_ORIGINS.includes(origin)) {
            callback(null, true);
        }
        else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true,
});
exports.rateLimitMiddleware = (0, express_rate_limit_1.default)({
    windowMs: env_1.env.RATE_LIMIT_WINDOW_MS,
    max: env_1.env.RATE_LIMIT_MAX,
    standardHeaders: true,
    legacyHeaders: false,
});
exports.hppMiddleware = (0, hpp_1.default)();
/** Default body size limit: 10kb. Apply with express.json({ limit: '10kb' }) where app is created. */
//# sourceMappingURL=security.js.map