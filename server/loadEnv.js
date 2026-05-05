import dotenv from 'dotenv';

// On Vercel, environment variables are automatically available
// Only load from .env files in development
if (process.env.NODE_ENV !== 'production') {
  const envFile = '.env';
  dotenv.config({ path: envFile });
  console.log('Loaded environment from', envFile);
} else {
  console.log('Production mode - using Vercel environment variables');
}
