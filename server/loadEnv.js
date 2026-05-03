import dotenv from 'dotenv';

// Load .env.production in production, .env otherwise
const envFile = process.env.NODE_ENV === 'production' ? '.env.production' : '.env';
dotenv.config({ path: envFile });
