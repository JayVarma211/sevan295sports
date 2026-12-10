import dotenv from 'dotenv';
import { neon } from '@neondatabase/serverless';

dotenv.config({ path: '.env.local' });

async function testConnection() {
  try {
    if (!process.env.DATABASE_URL) {
      throw new Error('DATABASE_URL not found in .env.local');
    }

    const sql = neon(process.env.DATABASE_URL);

    const result = await sql`SELECT NOW() AS time`;

    console.log('SUCCESS: Neon database connected!');
    console.log(result);

  } catch (error) {
    console.error('CONNECTION ERROR:', error.message);
  }
}

testConnection();