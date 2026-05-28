import { DataSource } from 'typeorm';
import { env, isProduction } from './env';
import path from 'path';

const migrationsPath = path.join(__dirname, '..', 'migrations', '*.{ts,js}');
export const AppDataSource = new DataSource({
  type: 'postgres',
  host: env.DB_HOST,
  port: env.DB_PORT,
  username: env.DB_USER,
  password: env.DB_PASSWORD,
  database: env.DB_NAME,
  ssl: env.DB_SSL ? { rejectUnauthorized: false } : false,
  synchronize: !isProduction,
  logging: isProduction ? ['error'] : false, //['query', 'error'],
  entities: [path.join(__dirname, '..', 'entities', '*.{ts,js}')],
  migrations: [migrationsPath],
  migrationsTableName: 'migrations',
});
