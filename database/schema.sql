-- TerraSale Database Schema
-- SQLite3 / PostgreSQL Compatible

-- Tabla de Vendedores
CREATE TABLE IF NOT EXISTS sellers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(100) NOT NULL,
    role VARCHAR(100) NOT NULL,
    bio TEXT,
    email VARCHAR(150) UNIQUE NOT NULL,
    phone VARCHAR(20),
    whatsapp VARCHAR(20),
    profile_image VARCHAR(255),
    is_active BOOLEAN DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de Terrenos/Propiedades
CREATE TABLE IF NOT EXISTS properties (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title VARCHAR(200) NOT NULL,
    location VARCHAR(200) NOT NULL,
    size VARCHAR(50) NOT NULL,
    price DECIMAL(12,2) NOT NULL,
    description TEXT,
    property_type VARCHAR(50) DEFAULT 'land',
    status VARCHAR(20) DEFAULT 'available', -- available, sold, reserved
    seller_id INTEGER,
    latitude DECIMAL(10,8),
    longitude DECIMAL(11,8),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (seller_id) REFERENCES sellers(id)
);

-- Tabla de Características de Propiedades
CREATE TABLE IF NOT EXISTS property_features (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    property_id INTEGER NOT NULL,
    feature VARCHAR(100) NOT NULL,
    FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE
);

-- Tabla de Imágenes de Propiedades
CREATE TABLE IF NOT EXISTS property_images (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    property_id INTEGER NOT NULL,
    image_url VARCHAR(255) NOT NULL,
    is_primary BOOLEAN DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE
);

-- Tabla de Contactos/Leads
CREATE TABLE IF NOT EXISTS contacts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150),
    phone VARCHAR(20),
    message TEXT,
    property_id INTEGER,
    contact_type VARCHAR(50) DEFAULT 'general',
    status VARCHAR(20) DEFAULT 'new',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (property_id) REFERENCES properties(id)
);

-- Tabla de Configuración Slack
CREATE TABLE IF NOT EXISTS slack_config (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    webhook_url VARCHAR(500),
    channel_name VARCHAR(100),
    bot_token VARCHAR(300),
    is_active BOOLEAN DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Insertar datos iniciales
INSERT INTO sellers (name, role, bio, email, phone, whatsapp, profile_image) VALUES
('María González', 'Asesora Senior', 'Experta en terrenos comerciales con 10 años de experiencia', 'maria@terrasale.com', '+59112345678', '+59112345678', '/assets/team/avatar1.jpg'),
('Carlos Rodríguez', 'Asesor Inmobiliario', 'Especialista en zonas residenciales y proyectos de inversión', 'carlos@terrasale.com', '+59165037136', '+59165037136', '/assets/team/avatar2.jpg'),
('Ana Martínez', 'Consultora', 'Enfocada en terrenos agrícolas y rurales', 'ana@terrasale.com', '+59112345680', '+59112345680', '/assets/team/avatar3.jpg');

INSERT INTO properties (title, location, size, price, description, seller_id) VALUES
('Terreno Zona Norte', 'Zona Norte, Santa Cruz', '500 m²', 45000.00, 'Excelente terreno en zona en desarrollo', 1),
('Lote Centro Histórico', 'Centro Histórico, La Paz', '350 m²', 80000.00, 'Terreno comercial en zona céntrica', 2),
('Propiedad Zona Sur', 'Zona Sur, Cochabamba', '1000 m²', 120000.00, 'Amplio terreno residencial', 3);

INSERT INTO property_features (property_id, feature) VALUES
(1, 'Agua'), (1, 'Luz'), (1, 'Cerca'),
(2, 'Comercial'), (2, 'Esquina'),
(3, 'Residencial'), (3, 'Seguridad');

INSERT INTO property_images (property_id, image_url, is_primary) VALUES
(1, '/assets/properties/land1.jpg', 1),
(2, '/assets/properties/land2.jpg', 1),
(3, '/assets/properties/land3.jpg', 1);