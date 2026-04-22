const { Pool } = require('pg');

// Build connection object from environment variables
const poolConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'lms_ai',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '', // Default to empty string for demo
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
};

// If DATABASE_URL is provided, use it instead (for production/Heroku)
const connectionString = process.env.DATABASE_URL;

const pool = new Pool(connectionString ? { connectionString } : poolConfig);

pool.on('error', (err) => {
  console.error('Unexpected PostgreSQL client error:', err);
});

pool.on('connect', () => {
  console.log('✅ PostgreSQL connected successfully');
});

module.exports = pool;
