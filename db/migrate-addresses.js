require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST, port: parseInt(process.env.DB_PORT),
  user: process.env.DB_USER, password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME, ssl: { rejectUnauthorized: false },
});

async function migrate() {
  // Create addresses table
  await pool.query(`
    CREATE TABLE IF NOT EXISTS addresses (
      id               SERIAL PRIMARY KEY,
      user_id          INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      order_id         INT REFERENCES orders(id) ON DELETE SET NULL,
      house_street     VARCHAR(255) NOT NULL,
      area             VARCHAR(255) NOT NULL,
      city             VARCHAR(100) NOT NULL,
      pincode          VARCHAR(10)  NOT NULL,
      phone            VARCHAR(15)  NOT NULL DEFAULT '',
      full_address     TEXT GENERATED ALWAYS AS (house_street || ', ' || area || ', ' || city || ' - ' || pincode) STORED,
      created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
  console.log('✅ Migration: addresses table created');
  pool.end();
}

migrate().catch(e => { console.error('Migration error:', e.message); pool.end(); });
