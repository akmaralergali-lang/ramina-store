CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  category VARCHAR(30) NOT NULL CHECK (category IN ('dress', 'suit', 'outerwear')),
  category_label VARCHAR(50) NOT NULL,
  price INTEGER NOT NULL CHECK (price > 0),
  material VARCHAR(150) NOT NULL,
  description TEXT NOT NULL,
  image TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY,
  customer_name VARCHAR(120) NOT NULL,
  customer_email VARCHAR(150) NOT NULL,
  delivery_date DATE NOT NULL,
  item_qty INTEGER NOT NULL CHECK (item_qty BETWEEN 1 AND 10),
  order_notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);