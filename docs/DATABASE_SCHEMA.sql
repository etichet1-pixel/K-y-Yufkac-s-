-- Köy Yufkacısı ERP - PostgreSQL Şeması
-- TypeORM synchronize:true ile otomatik oluşturulur.
-- Bu dosya referans amaçlıdır.

-- Kullanıcılar
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR UNIQUE NOT NULL,
    password VARCHAR NOT NULL,
    full_name VARCHAR NOT NULL,
    phone VARCHAR,
    role VARCHAR CHECK (role IN ('admin','courier','production','sales')) DEFAULT 'sales',
    is_active BOOLEAN DEFAULT true,
    avatar_url VARCHAR,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Müşteriler
CREATE TABLE customers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name VARCHAR NOT NULL,
    phone VARCHAR UNIQUE NOT NULL,
    email VARCHAR,
    address TEXT,
    city VARCHAR,
    district VARCHAR,
    latitude DECIMAL(10,7),
    longitude DECIMAL(10,7),
    customer_type VARCHAR CHECK (customer_type IN ('regular','wholesale','one_time')) DEFAULT 'regular',
    notes TEXT,
    is_active BOOLEAN DEFAULT true,
    is_whatsapp_subscribed BOOLEAN DEFAULT false,
    total_spent DECIMAL(10,2) DEFAULT 0,
    total_orders INTEGER DEFAULT 0,
    last_order_date TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Ürünler
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR NOT NULL,
    description TEXT,
    category VARCHAR CHECK (category IN ('yufka','ekmek','borek','other')) DEFAULT 'yufka',
    price DECIMAL(10,2) NOT NULL,
    cost_price DECIMAL(10,2) NOT NULL,
    unit VARCHAR DEFAULT 'adet',
    stock_quantity DECIMAL(10,2) DEFAULT 0,
    min_stock_level DECIMAL(10,2) DEFAULT 10,
    is_active BOOLEAN DEFAULT true,
    image_url VARCHAR,
    vat_rate DECIMAL(5,2) DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Siparişler
CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_number VARCHAR UNIQUE NOT NULL,
    customer_id UUID REFERENCES customers(id),
    assigned_user_id UUID REFERENCES users(id),
    status VARCHAR CHECK (status IN ('pending','confirmed','preparing','ready','out_for_delivery','delivered','cancelled')) DEFAULT 'pending',
    source VARCHAR CHECK (source IN ('website','whatsapp','phone','manual')) DEFAULT 'manual',
    delivery_type VARCHAR CHECK (delivery_type IN ('local','cargo','pickup')) DEFAULT 'local',
    payment_status VARCHAR CHECK (payment_status IN ('pending','paid','refunded')) DEFAULT 'pending',
    subtotal DECIMAL(10,2) DEFAULT 0,
    discount_amount DECIMAL(10,2) DEFAULT 0,
    delivery_fee DECIMAL(10,2) DEFAULT 0,
    total DECIMAL(10,2) DEFAULT 0,
    delivery_address TEXT,
    delivery_latitude DECIMAL(10,7),
    delivery_longitude DECIMAL(10,7),
    scheduled_delivery_at TIMESTAMP,
    delivered_at TIMESTAMP,
    notes TEXT,
    cargo_tracking_number VARCHAR,
    cargo_company VARCHAR,
    whatsapp_message_id VARCHAR,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Sipariş Kalemleri
CREATE TABLE order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id),
    quantity DECIMAL(10,2) NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    notes VARCHAR
);

-- Teslimat Rotaları
CREATE TABLE delivery_routes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR NOT NULL,
    route_date DATE NOT NULL,
    courier_id UUID REFERENCES users(id),
    status VARCHAR CHECK (status IN ('planned','in_progress','completed','cancelled')) DEFAULT 'planned',
    estimated_distance DECIMAL(10,2),
    estimated_duration DECIMAL(10,2),
    fuel_cost DECIMAL(10,2),
    started_at TIMESTAMP,
    completed_at TIMESTAMP,
    optimized_polyline JSONB,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Rota Durakları
CREATE TABLE route_stops (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    route_id UUID REFERENCES delivery_routes(id) ON DELETE CASCADE,
    order_id UUID REFERENCES orders(id),
    stop_order INTEGER NOT NULL,
    latitude DECIMAL(10,7) NOT NULL,
    longitude DECIMAL(10,7) NOT NULL,
    address TEXT NOT NULL,
    status VARCHAR CHECK (status IN ('pending','arrived','delivered','failed')) DEFAULT 'pending',
    arrived_at TIMESTAMP,
    delivered_at TIMESTAMP,
    notes TEXT,
    distance_from_previous DECIMAL(10,2)
);

-- Finansal İşlemler
CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    type VARCHAR CHECK (type IN ('income','expense')) NOT NULL,
    category VARCHAR CHECK (category IN ('sales','flour','labor','fuel','cargo','utilities','maintenance','other')) NOT NULL,
    description VARCHAR NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    transaction_date DATE NOT NULL,
    order_id UUID REFERENCES orders(id),
    receipt_url VARCHAR,
    notes TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Üretim Planları
CREATE TABLE production_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    plan_date DATE NOT NULL,
    status VARCHAR CHECK (status IN ('planned','in_progress','completed')) DEFAULT 'planned',
    notes TEXT,
    started_at TIMESTAMP,
    completed_at TIMESTAMP,
    total_flour_used DECIMAL(10,2),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Üretim Kalemleri
CREATE TABLE production_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    plan_id UUID REFERENCES production_plans(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id),
    planned_quantity DECIMAL(10,2) NOT NULL,
    actual_quantity DECIMAL(10,2) DEFAULT 0,
    waste_quantity DECIMAL(10,2) DEFAULT 0,
    flour_required DECIMAL(10,2)
);

-- Stok
CREATE TABLE stocks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR NOT NULL,
    category VARCHAR CHECK (category IN ('flour','oil','salt','packaging','other')) DEFAULT 'other',
    quantity DECIMAL(10,2) DEFAULT 0,
    unit VARCHAR DEFAULT 'kg',
    min_level DECIMAL(10,2) DEFAULT 0,
    unit_cost DECIMAL(10,2) DEFAULT 0,
    supplier VARCHAR,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- İndeksler (performans için)
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX idx_orders_customer_id ON orders(customer_id);
CREATE INDEX idx_transactions_date ON transactions(transaction_date DESC);
CREATE INDEX idx_transactions_type ON transactions(type);
CREATE INDEX idx_route_stops_route_id ON route_stops(route_id);
CREATE INDEX idx_delivery_routes_date ON delivery_routes(route_date DESC);
CREATE INDEX idx_customers_phone ON customers(phone);
