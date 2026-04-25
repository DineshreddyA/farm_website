-- Reddy Farms PostgreSQL Schema (Aiven)
-- Run via: node db/run-schema.js

CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
  name          VARCHAR(100)  NOT NULL,
  email         VARCHAR(150)  UNIQUE NOT NULL,
  phone         VARCHAR(15)   NOT NULL,
  password_hash VARCHAR(255)  NOT NULL,
  role          VARCHAR(20)   DEFAULT 'customer',
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS orders (
  id               SERIAL PRIMARY KEY,
  user_id          INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  variety          VARCHAR(100)   NOT NULL,
  weight_kg        INT            NOT NULL,
  price_per_kg     DECIMAL(8,2)   NOT NULL,
  total_price      DECIMAL(8,2)   NOT NULL,
  packaging_charge DECIMAL(8,2)   DEFAULT 0,
  token_amount     DECIMAL(8,2)   DEFAULT 0,
  payment_status   VARCHAR(20)    DEFAULT 'pending',
  delivery_address TEXT,
  notes            TEXT,
  created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS payments (
  id           SERIAL PRIMARY KEY,
  order_id     INT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  user_id      INT NOT NULL REFERENCES users(id)  ON DELETE CASCADE,
  amount       DECIMAL(8,2) NOT NULL,
  payment_type VARCHAR(10)  NOT NULL,
  upi_ref      VARCHAR(100),
  status       VARCHAR(20)  DEFAULT 'pending',
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Admin user (password: admin123)
INSERT INTO users (name, email, phone, password_hash, role)
VALUES (
  'Admin',
  'admin@reddyfarms.com',
  '8790633938',
  '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lh7y',
  'admin'
) ON CONFLICT (email) DO NOTHING;
