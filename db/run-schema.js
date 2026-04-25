// Run this once to create all tables in the Aiven PostgreSQL database
require('dotenv').config();
const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

const pool = new Pool({
  host:     process.env.DB_HOST,
  port:     parseInt(process.env.DB_PORT),
  user:     process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl:      { rejectUnauthorized: false },
});

const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');

pool.query(schema)
  .then(() => {
    console.log('✅ Schema applied successfully! All tables created.');
    pool.end();
  })
  .catch(err => {
    console.error('❌ Schema error:', err.message);
    pool.end();
    process.exit(1);
  });
