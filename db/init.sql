-- ShopEase database (v2)
-- Safe to run many times: it only creates or adds what is missing.

-- Sheet 1: products we sell
CREATE TABLE IF NOT EXISTS products (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,
    description TEXT,
    price       NUMERIC(10, 2) NOT NULL,
    image_url   TEXT
);

-- NEW Sheet: customer accounts
CREATE TABLE IF NOT EXISTS users (
    id            SERIAL PRIMARY KEY,
    name          VARCHAR(100) NOT NULL,
    email         VARCHAR(255) UNIQUE NOT NULL,  -- UNIQUE: one account per email
    password_hash TEXT NOT NULL,                 -- never the real password
    created_at    TIMESTAMP DEFAULT NOW()
);

-- Sheet 2: orders (who bought, total amount)
CREATE TABLE IF NOT EXISTS orders (
    id            SERIAL PRIMARY KEY,
    customer_name VARCHAR(100) NOT NULL,
    total         NUMERIC(10, 2) NOT NULL,
    created_at    TIMESTAMP DEFAULT NOW()
);

-- NEW columns on orders (added only if missing)
ALTER TABLE orders ADD COLUMN IF NOT EXISTS user_id        INTEGER REFERENCES users(id);
ALTER TABLE orders ADD COLUMN IF NOT EXISTS address        TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS city           VARCHAR(100);
ALTER TABLE orders ADD COLUMN IF NOT EXISTS pincode        VARCHAR(10);
ALTER TABLE orders ADD COLUMN IF NOT EXISTS phone          VARCHAR(20);
ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_method VARCHAR(30);
ALTER TABLE orders ADD COLUMN IF NOT EXISTS status         VARCHAR(20) DEFAULT 'placed';

-- Sheet 3: which products are in which order
CREATE TABLE IF NOT EXISTS order_items (
    id         SERIAL PRIMARY KEY,
    order_id   INTEGER REFERENCES orders(id),
    product_id INTEGER REFERENCES products(id),
    quantity   INTEGER NOT NULL,
    price      NUMERIC(10, 2) NOT NULL
);

-- NEW column: product category (used by the tabs on the home page)
ALTER TABLE products ADD COLUMN IF NOT EXISTS category VARCHAR(50) NOT NULL DEFAULT 'Other';

-- Sample products: only added when the products table is empty
-- Images live in frontend/images/ and are served by Nginx at /images/...
INSERT INTO products (name, description, price, image_url, category)
SELECT * FROM (VALUES
 ('Wireless Headphones', 'Over-ear, 30-hour battery',      2499.00, '/images/headphones.jpg',   'Electronics'),
 ('Smart Watch',         'Tracks steps and heart rate',    3999.00, '/images/smart-watch.jpg',  'Electronics'),
 ('Backpack',            'Fits a 15 inch laptop',          1799.00, '/images/backpack.jpg',     'Bags'),
 ('Coffee Mug',          'Ceramic, 350 ml',                 399.00, '/images/mug.jpg',          'Home'),
 ('Desk Lamp',           'Warm LED, adjustable arm',       1299.00, '/images/desk-lamp.jpg',    'Home'),
 ('Sneakers',            'Lightweight everyday trainers',  3499.00, '/images/sneakers.jpg',     'Fashion'),
 ('Water Bottle',        'Steel, keeps cold 24 hours',      599.00, '/images/water-bottle.jpg', 'Essentials'),
 ('Notebook Set',        '3 ruled notebooks, A5',           349.00, '/images/notebooks.jpg',    'Essentials'),
 ('Wireless Earbuds',    '24-hour battery with case',      1999.00, '/images/earbuds.jpg',      'Electronics'),
 ('Sunglasses',          'Polarised, UV400',                899.00, '/images/sunglasses.jpg',   'Fashion')
) AS sample(name, description, price, image_url, category)
WHERE NOT EXISTS (SELECT 1 FROM products);
