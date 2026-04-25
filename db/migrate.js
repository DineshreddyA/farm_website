require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST, port: parseInt(process.env.DB_PORT),
  user: process.env.DB_USER, password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME, ssl: { rejectUnauthorized: false },
});

async function migrate() {
  // Add packaging_charge column if it doesn't exist
  await pool.query(`
    ALTER TABLE orders ADD COLUMN IF NOT EXISTS packaging_charge DECIMAL(8,2) DEFAULT 0;
  `);
  // Update token_amount default to 0 (will be set dynamically)
  await pool.query(`
    ALTER TABLE orders ALTER COLUMN token_amount SET DEFAULT 0;
  `);
  console.log('✅ Migration complete: packaging_charge column added');
  pool.end();
}

migrate().catch(e => { console.error('Migration error:', e.message); pool.end(); });
