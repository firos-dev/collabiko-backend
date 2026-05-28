"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppDataSource = void 0;
const typeorm_1 = require("typeorm");
const env_1 = require("./env");
const path_1 = __importDefault(require("path"));
const migrationsPath = path_1.default.join(__dirname, '..', 'migrations', '*.{ts,js}');
exports.AppDataSource = new typeorm_1.DataSource({
    type: 'postgres',
    host: env_1.env.DB_HOST,
    port: env_1.env.DB_PORT,
    username: env_1.env.DB_USER,
    password: env_1.env.DB_PASSWORD,
    database: env_1.env.DB_NAME,
    ssl: env_1.env.DB_SSL ? { rejectUnauthorized: false } : false,
    synchronize: !env_1.isProduction,
    logging: env_1.isProduction ? ['error'] : false, //['query', 'error'],
    entities: [path_1.default.join(__dirname, '..', 'entities', '*.{ts,js}')],
    migrations: [migrationsPath],
    migrationsTableName: 'migrations',
});
//# sourceMappingURL=database.js.map