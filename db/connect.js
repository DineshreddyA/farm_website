const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host:     process.env.DB_HOST,
  port:     parseInt(process.env.DB_PORT) || 5432,
  user:     process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl:      { rejectUnauthorized: false }, // required for Aiven
});

// Test connection on startup
pool.connect()
  .then(client => {
    console.log('✅ PostgreSQL (Aiven) connected successfully');
    client.release();
  })
  .catch(err => {
    console.error('❌ DB connection failed:', err.message);
  });

// Helper to match mysql2-style query calls: db.query(sql, params)
module.exports = {
  query: (text, params) => pool.query(text, params),
};
