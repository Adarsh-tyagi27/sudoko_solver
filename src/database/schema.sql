-- Drop tables if they exist (Clean slate)
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS users;

-- 1. Users Table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Products Table (The core of our concurrency demo)
CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL, -- Always use DECIMAL for money, never FLOAT
    stock INTEGER NOT NULL CHECK (stock >= 0), -- Database constraint to prevent negative stock
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Orders Table
CREATE TABLE orders (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    status VARCHAR(50) DEFAULT 'PENDING', -- PENDING, COMPLETED, FAILED
    total_amount DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Order Items Table
CREATE TABLE order_items (
    id SERIAL PRIMARY KEY,
    order_id INTEGER REFERENCES orders(id) ON DELETE CASCADE,
    product_id INTEGER REFERENCES products(id),
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    price_at_purchase DECIMAL(10, 2) NOT NULL -- Snapshot price so historical data doesn't change if product price updates
);

-- Seed Initial Data
INSERT INTO products (name, description, price, stock) VALUES
('High-End Laptop', '16GB RAM, 1TB SSD', 1200.00, 5), -- Low stock for testing concurrency!
('Wireless Mouse', 'Ergonomic design', 50.00, 100),
('Mechanical Keyboard', 'Blue switches', 150.00, 2); 

INSERT INTO users (email, password_hash) VALUES
('test@example.com', 'hashed_password_placeholder');
