"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.isProduction = exports.env = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
function getEnv(key, defaultValue) {
    const value = process.env[key] ?? defaultValue;
    if (value === undefined) {
        throw new Error(`Missing required environment variable: ${key}`);
    }
    return value;
}
function getEnvNumber(key, defaultValue) {
    const value = process.env[key];
    if (value === undefined || value === '')
        return defaultValue;
    const num = parseInt(value, 10);
    if (Number.isNaN(num)) {
        throw new Error(`Environment variable ${key} must be a number`);
    }
    return num;
}
function getEnvBool(key, defaultValue) {
    const value = process.env[key];
    if (value === undefined || value === '')
        return defaultValue;
    return value.toLowerCase() === 'true' || value === '1';
}
exports.env = {
    NODE_ENV: getEnv('NODE_ENV', 'development'),
    PORT: getEnvNumber('PORT', 3000),
    DB_HOST: getEnv('DB_HOST', 'localhost'),
    DB_PORT: getEnvNumber('DB_PORT', 5432),
    DB_NAME: getEnv('DB_NAME', 'collabiko'),
    DB_USER: getEnv('DB_USER', 'postgres'),
    DB_PASSWORD: getEnv('DB_PASSWORD', ''),
    DB_SSL: getEnvBool('DB_SSL', false),
    ALLOWED_ORIGINS: getEnv('ALLOWED_ORIGINS', 'http://localhost:3000,http://localhost:5173').split(',').map(s => s.trim()),
    RATE_LIMIT_WINDOW_MS: getEnvNumber('RATE_LIMIT_WINDOW_MS', 900000),
    RATE_LIMIT_MAX: getEnvNumber('RATE_LIMIT_MAX', 100),
    JWT_SECRET: getEnv('JWT_SECRET', 'dev-secret-change-in-production'),
    JWT_EXPIRES_IN: getEnv('JWT_EXPIRES_IN', '7d'),
    /** Google OAuth – required for Google login. Create at https://console.cloud.google.com/apis/credentials */
    GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID ?? '',
};
exports.isProduction = exports.env.NODE_ENV === 'production';
//# sourceMappingURL=env.js.map