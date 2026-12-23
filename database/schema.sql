-- Reference PostgreSQL schema. The FastAPI backend creates these tables
-- automatically at startup (SQLAlchemy metadata) for local SQLite use;
-- this file is provided for deploying against Postgres/Supabase directly.

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'USER',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(120) UNIQUE NOT NULL,
  description TEXT
);

CREATE TABLE IF NOT EXISTS foods (
  id SERIAL PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  scientific_name VARCHAR(200),
  category_id INTEGER REFERENCES categories(id),
  description TEXT,
  image_url VARCHAR(500),
  status VARCHAR(30) NOT NULL DEFAULT 'PENDING_REVIEW',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS toxins (
  id SERIAL PRIMARY KEY,
  name VARCHAR(180) UNIQUE NOT NULL,
  alternative_name VARCHAR(255),
  description TEXT,
  health_effects TEXT,
  prevention TEXT,
  source_note TEXT,
  status VARCHAR(30) NOT NULL DEFAULT 'PENDING_REVIEW',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS food_toxins (
  food_id INTEGER NOT NULL REFERENCES foods(id) ON DELETE CASCADE,
  toxin_id INTEGER NOT NULL REFERENCES toxins(id) ON DELETE CASCADE,
  PRIMARY KEY (food_id, toxin_id)
);

INSERT INTO categories (name, description) VALUES
('Root vegetables','Root and tuber crops'),
('Legumes','Beans and other legumes'),
('Vegetables','Common vegetable foods'),
('Nuts & seeds','Seeds and nut crops'),
('Mushrooms','Cultivated and wild mushrooms')
ON CONFLICT (name) DO NOTHING;
