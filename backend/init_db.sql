-- Create products table
CREATE TABLE IF NOT EXISTS products (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    price DECIMAL(12, 2) NOT NULL,
    stock INTEGER NOT NULL DEFAULT 0,
    category VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create promotions table
CREATE TABLE IF NOT EXISTS promotions (
    id SERIAL PRIMARY KEY,
    category VARCHAR(100) NOT NULL,
    promo_text TEXT NOT NULL,
    active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert sample products
INSERT INTO products (id, name, price, stock, category) VALUES
('laptop_x1', 'Laptop X1', 15000000.00, 10, 'electronics'),
('phone_y2', 'Phone Y2', 8000000.00, 25, 'electronics'),
('shirt_z3', 'Shirt Z3', 150000.00, 100, 'clothing'),
('laptop_pro', 'Laptop Pro Max', 25000000.00, 5, 'electronics'),
('headphone_a1', 'Wireless Headphone A1', 1500000.00, 50, 'electronics')
ON CONFLICT (id) DO NOTHING;

-- Insert sample promotions
INSERT INTO promotions (category, promo_text, active) VALUES
('electronics', 'Diskon 10% untuk pembelian di atas 10 juta.', true),
('clothing', 'Beli 2 gratis 1.', true)
ON CONFLICT DO NOTHING;
