import 'reflect-metadata';
import { AppDataSource } from './src/config/database';

async function main() {
  try {
    await AppDataSource.initialize();
    console.log('AppDataSource initialized');
    
    const isSynced = await AppDataSource.synchronize();
    console.log('Database synchronized:', isSynced);
    
    await AppDataSource.destroy();
    console.log('AppDataSource destroyed');
  } catch (error) {
    console.error('Error during synchronization:', error);
    process.exit(1);
  }
}

main();
