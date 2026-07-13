import { drizzle } from 'drizzle-orm/postgres-js';
import { migrate } from 'drizzle-orm/postgres-js/migrator';
import postgres from 'postgres';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env' });

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is missing');
}

const migrationClient = postgres(process.env.DATABASE_URL, {
  max: 1,
});

const db = drizzle(migrationClient);

async function runMigration() {
  try {
    console.log('Running database migrations...');

    await migrate(db, {
      migrationsFolder: './migrations',
    });

    console.log('Database migrations completed successfully.');
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  } finally {
    await migrationClient.end();
  }
}

runMigration(); 