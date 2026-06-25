-- =============================================
-- Sri Venkateshwara Sarees - Database Schema
-- MySQL Database Script
-- =============================================

CREATE DATABASE IF NOT EXISTS saree_store;
USE saree_store;

-- =============================================
-- USERS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    phone VARCHAR(15),
    password VARCHAR(255) NOT NULL,
    role ENUM('customer', 'admin') DEFAULT 'customer',
    avatar VARCHAR(255) DEFAULT NULL,
    is_blocked TINYINT(1) DEFAULT 0,
    force_password_change TINYINT(1) DEFAULT 0,
    reset_token VARCHAR(255) DEFAULT NULL,
    reset_token_expiry DATETIME DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =============================================
-- CATEGORIES TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    image VARCHAR(255) DEFAULT NULL,
    is_active TINYINT(1) DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =============================================
-- PRODUCTS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    discount DECIMAL(5, 2) DEFAULT 0,
    stock INT DEFAULT 0,
    category_id INT,
    fabric VARCHAR(100),
    color VARCHAR(100),
    occasion VARCHAR(100),
    weave VARCHAR(100),
    state_origin VARCHAR(100),
    brand VARCHAR(100) DEFAULT 'Sri Venkateshwara',
    weight VARCHAR(50),
    length VARCHAR(50) DEFAULT '5.5 meters',
    blouse_piece TINYINT(1) DEFAULT 1,
    care_instructions TEXT,
    image VARCHAR(255),
    images JSON,
    is_featured TINYINT(1) DEFAULT 0,
    is_bestseller TINYINT(1) DEFAULT 0,
    is_new_arrival TINYINT(1) DEFAULT 0,
    is_active TINYINT(1) DEFAULT 1,
    avg_rating DECIMAL(2,1) DEFAULT 0,
    total_reviews INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
    INDEX idx_category (category_id),
    INDEX idx_price (price),
    INDEX idx_fabric (fabric),
    INDEX idx_color (color),
    INDEX idx_occasion (occasion),
    INDEX idx_featured (is_featured),
    INDEX idx_bestseller (is_bestseller),
    INDEX idx_new_arrival (is_new_arrival),
    FULLTEXT INDEX idx_search (name, description, fabric, color, occasion)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =============================================
-- PRODUCT VARIANTS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS product_variants (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NOT NULL,
    color VARCHAR(100),
    size VARCHAR(50),
    price_adjustment DECIMAL(10, 2) DEFAULT 0,
    stock INT DEFAULT 0,
    sku VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    INDEX idx_product (product_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =============================================
-- REVIEWS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS reviews (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NOT NULL,
    user_id INT NOT NULL,
    rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    is_approved TINYINT(1) DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_review (product_id, user_id),
    INDEX idx_product (product_id),
    INDEX idx_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =============================================
-- WISHLIST TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS wishlist (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    product_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    UNIQUE KEY unique_wishlist (user_id, product_id),
    INDEX idx_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =============================================
-- CART TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS cart (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT DEFAULT 1,
    saved_for_later TINYINT(1) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    UNIQUE KEY unique_cart_item (user_id, product_id),
    INDEX idx_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =============================================
-- ADDRESSES TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS addresses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    phone VARCHAR(15) NOT NULL,
    address_line1 VARCHAR(255) NOT NULL,
    address_line2 VARCHAR(255),
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    pincode VARCHAR(10) NOT NULL,
    is_default TINYINT(1) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =============================================
-- ORDERS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    address_id INT,
    subtotal DECIMAL(10, 2) NOT NULL,
    shipping_charge DECIMAL(10, 2) DEFAULT 0,
    gst_amount DECIMAL(10, 2) DEFAULT 0,
    discount_amount DECIMAL(10, 2) DEFAULT 0,
    total_amount DECIMAL(10, 2) NOT NULL,
    coupon_code VARCHAR(50) DEFAULT NULL,
    status ENUM('pending', 'confirmed', 'packed', 'shipped', 'out_for_delivery', 'delivered', 'cancelled') DEFAULT 'pending',
    payment_method VARCHAR(50) DEFAULT 'cod',
    payment_status ENUM('pending', 'paid', 'failed', 'refunded') DEFAULT 'pending',
    payment_id VARCHAR(255) DEFAULT NULL,
    shipping_address JSON,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user (user_id),
    INDEX idx_status (status),
    INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =============================================
-- ORDER ITEMS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    product_name VARCHAR(200),
    quantity INT NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    discount DECIMAL(5, 2) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT,
    INDEX idx_order (order_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =============================================
-- COUPONS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS coupons (
    id INT AUTO_INCREMENT PRIMARY KEY,
    coupon_code VARCHAR(50) NOT NULL UNIQUE,
    description VARCHAR(255),
    discount_percentage DECIMAL(5, 2) NOT NULL,
    min_order_amount DECIMAL(10, 2) DEFAULT 0,
    max_discount_amount DECIMAL(10, 2) DEFAULT NULL,
    usage_limit INT DEFAULT NULL,
    used_count INT DEFAULT 0,
    is_active TINYINT(1) DEFAULT 1,
    expiry_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_code (coupon_code),
    INDEX idx_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =============================================
-- BANNERS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS banners (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200),
    subtitle VARCHAR(255),
    image VARCHAR(255) NOT NULL,
    link VARCHAR(255),
    position INT DEFAULT 0,
    is_active TINYINT(1) DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =============================================
-- CONTACT MESSAGES TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS contact_messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL,
    phone VARCHAR(15),
    subject VARCHAR(200),
    message TEXT NOT NULL,
    is_read TINYINT(1) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_read (is_read)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =============================================
-- SEED DATA: Admin User
-- Password: Admin@123 (bcrypt hashed)
-- =============================================
INSERT INTO users (name, email, phone, password, role, force_password_change) VALUES
('Admin', 'admin@srisarees.com', '9876543210', '$2a$10$8KzQz5Y5K5K5K5K5K5K5KeX5X5X5X5X5X5X5X5X5X5X5X5X5X5X5X', 'admin', 1);

-- =============================================
-- SEED DATA: Categories
-- =============================================
INSERT INTO categories (name, description, image) VALUES
('Silk Sarees', 'Luxurious pure silk sarees handcrafted with traditional motifs and rich textures. Perfect for weddings and grand occasions.', '/assets/images/categories/silk.jpg'),
('Cotton Sarees', 'Comfortable and breathable cotton sarees ideal for daily wear and casual occasions. Lightweight and easy to drape.', '/assets/images/categories/cotton.jpg'),
('Designer Sarees', 'Contemporary designer sarees featuring modern patterns, embellishments, and fusion styles for the fashion-forward woman.', '/assets/images/categories/designer.jpg'),
('Bridal Sarees', 'Exquisite bridal sarees with heavy embroidery, zari work, and rich pallu designs. Make your special day unforgettable.', '/assets/images/categories/bridal.jpg'),
('Banarasi Sarees', 'Timeless Banarasi sarees from the holy city of Varanasi, known for gold and silver brocade, fine silk, and opulent designs.', '/assets/images/categories/banarasi.jpg'),
('Kanjivaram Sarees', 'Iconic Kanjivaram sarees from Tamil Nadu, featuring temple borders, rich colors, and pure mulberry silk weave.', '/assets/images/categories/kanjivaram.jpg'),
('Party Wear Sarees', 'Glamorous party wear sarees with sequins, beadwork, and trendy designs. Stand out at every celebration.', '/assets/images/categories/partywear.jpg'),
('Casual Sarees', 'Everyday casual sarees in georgette, chiffon, and crepe. Affordable elegance for office and daily use.', '/assets/images/categories/casual.jpg');

-- =============================================
-- SEED DATA: 50 Products
-- =============================================
INSERT INTO products (name, description, price, discount, stock, category_id, fabric, color, occasion, weave, state_origin, brand, weight, length, blouse_piece, care_instructions, image, is_featured, is_bestseller, is_new_arrival, avg_rating, total_reviews) VALUES

-- Silk Sarees (1-7)
('Royal Patola Silk Saree', 'Exquisite double ikat Patola silk saree with traditional geometric patterns. Each piece is handwoven by master artisans of Gujarat, making it a true collector\'s item. Features intricate designs on both sides.', 12500.00, 10, 15, 1, 'Pure Silk', 'Red', 'Wedding', 'Patola', 'Gujarat', 'Sri Venkateshwara', '650g', '5.5 meters', 1, 'Dry clean only. Store in muslin cloth.', '/assets/images/products/patola-silk-1.jpg', 1, 1, 0, 4.8, 24),

('Golden Tussar Silk Saree', 'Natural golden Tussar silk saree with hand-painted tribal art motifs. The raw texture and earthy tones make this a unique piece. Comes with a matching blouse piece.', 8900.00, 5, 20, 1, 'Tussar Silk', 'Golden', 'Festival', 'Handloom', 'Jharkhand', 'Sri Venkateshwara', '500g', '5.5 meters', 1, 'Dry clean recommended. Iron on low heat.', '/assets/images/products/tussar-silk-2.jpg', 1, 0, 1, 4.5, 18),

('Mysore Crepe Silk Saree', 'Luxurious Mysore crepe silk saree in deep purple with gold zari border. Known for its smooth texture and rich drape. A hallmark of South Indian elegance.', 6500.00, 15, 25, 1, 'Crepe Silk', 'Purple', 'Party', 'Machine', 'Karnataka', 'Sri Venkateshwara', '450g', '5.5 meters', 1, 'Dry clean only. Avoid direct sunlight.', '/assets/images/products/mysore-silk-3.jpg', 0, 1, 0, 4.3, 12),

('Assam Muga Silk Saree', 'Rare Assam Muga silk saree with natural golden sheen. This naturally golden silk is exclusive to Assam and gets more lustrous with each wash. Adorned with traditional Assamese motifs.', 15000.00, 8, 10, 1, 'Muga Silk', 'Gold', 'Wedding', 'Handloom', 'Assam', 'Sri Venkateshwara', '550g', '5.5 meters', 1, 'Gentle wash. Air dry in shade.', '/assets/images/products/muga-silk-4.jpg', 1, 0, 1, 4.9, 8),

('Chanderi Silk Saree', 'Elegant Chanderi silk saree with delicate butis and sheer texture. The lightweight fabric combined with traditional Chanderi motifs creates an ethereal draping experience.', 4500.00, 12, 30, 1, 'Chanderi Silk', 'Peach', 'Casual', 'Handloom', 'Madhya Pradesh', 'Sri Venkateshwara', '350g', '5.5 meters', 1, 'Hand wash gently. Iron on medium.', '/assets/images/products/chanderi-silk-5.jpg', 0, 0, 1, 4.2, 15),

('Bhagalpuri Silk Saree', 'Rich Bhagalpuri silk saree featuring bold floral prints and contrast pallu. Known for its distinctive texture and vibrant colors that make a lasting impression.', 3800.00, 20, 35, 1, 'Bhagalpuri Silk', 'Maroon', 'Festival', 'Machine', 'Bihar', 'Sri Venkateshwara', '400g', '5.5 meters', 1, 'Dry clean for best results.', '/assets/images/products/bhagalpuri-silk-6.jpg', 0, 1, 0, 4.0, 22),

('Baluchari Silk Saree', 'Heritage Baluchari silk saree with mythological scenes woven in the pallu. This UNESCO-recognized art form from Bengal depicts stories from the Ramayana and Mahabharata.', 11000.00, 0, 12, 1, 'Pure Silk', 'Burgundy', 'Wedding', 'Jacquard', 'West Bengal', 'Sri Venkateshwara', '600g', '5.5 meters', 1, 'Dry clean only. Handle with care.', '/assets/images/products/baluchari-silk-7.jpg', 1, 0, 0, 4.7, 10),

-- Cotton Sarees (8-13)
('Khadi Cotton Handloom Saree', 'Authentic khadi cotton saree handspun and handwoven by rural artisans. The natural off-white fabric with indigo block prints embodies the spirit of Swadeshi craftsmanship.', 2200.00, 10, 50, 2, 'Khadi Cotton', 'White', 'Casual', 'Handloom', 'Gujarat', 'Sri Venkateshwara', '300g', '5.5 meters', 1, 'Hand wash. Use mild detergent.', '/assets/images/products/khadi-cotton-8.jpg', 0, 1, 0, 4.1, 30),

('Pochampally Ikat Cotton Saree', 'Vibrant Pochampally ikat cotton saree with tie-dye geometric patterns. Each yarn is meticulously dyed before weaving, creating the signature blurred-edge motifs.', 3200.00, 15, 40, 2, 'Cotton', 'Blue', 'Office', 'Ikat', 'Telangana', 'Sri Venkateshwara', '320g', '5.5 meters', 1, 'Hand wash separately. Colors may bleed initially.', '/assets/images/products/pochampally-cotton-9.jpg', 0, 0, 1, 4.4, 16),

('Mangalagiri Cotton Saree', 'Classic Mangalagiri cotton saree with nuni (fine) zari border. The lightweight fabric and minimalist design make it perfect for summer wear and daily use.', 1800.00, 5, 60, 2, 'Cotton', 'Yellow', 'Daily Wear', 'Handloom', 'Andhra Pradesh', 'Sri Venkateshwara', '280g', '5.5 meters', 1, 'Machine wash on gentle cycle.', '/assets/images/products/mangalagiri-cotton-10.jpg', 0, 0, 0, 4.0, 25),

('Sambalpuri Cotton Saree', 'Traditional Sambalpuri cotton saree with bandha (tie-dye) work featuring temple and fish motifs. A GI-tagged textile art from Odisha with cultural significance.', 2800.00, 10, 35, 2, 'Cotton', 'Orange', 'Festival', 'Ikat', 'Odisha', 'Sri Venkateshwara', '310g', '5.5 meters', 1, 'Hand wash recommended.', '/assets/images/products/sambalpuri-cotton-11.jpg', 0, 1, 0, 4.3, 19),

('Bengal Tant Cotton Saree', 'Lightweight Bengal Tant cotton saree with jamdani-inspired motifs. The transparent weave and delicate threadwork make it ideal for the humid tropical climate.', 1500.00, 0, 70, 2, 'Tant Cotton', 'Pink', 'Casual', 'Tant', 'West Bengal', 'Sri Venkateshwara', '250g', '5.5 meters', 1, 'Machine washable. Light iron.', '/assets/images/products/tant-cotton-12.jpg', 0, 0, 1, 4.2, 14),

('Chettinad Cotton Saree', 'Bold Chettinad cotton saree with large checks and vibrant color combinations. Handwoven in Karaikudi, these sarees are known for their durability and striking patterns.', 2000.00, 8, 45, 2, 'Cotton', 'Green', 'Daily Wear', 'Handloom', 'Tamil Nadu', 'Sri Venkateshwara', '290g', '5.5 meters', 1, 'Machine wash. Colorfast fabric.', '/assets/images/products/chettinad-cotton-13.jpg', 0, 0, 0, 3.9, 11),

-- Designer Sarees (14-19)
('Sequin Georgette Designer Saree', 'Stunning georgette saree with all-over sequin work and embroidered border. The shimmering fabric catches light beautifully, making it perfect for evening events and cocktail parties.', 5500.00, 20, 20, 3, 'Georgette', 'Black', 'Party', 'Machine', 'Mumbai', 'Sri Venkateshwara', '400g', '5.5 meters', 1, 'Dry clean only.', '/assets/images/products/sequin-designer-14.jpg', 1, 0, 1, 4.6, 20),

('Ruffle Border Designer Saree', 'Contemporary designer saree with ruffled border and pre-stitched pleats. Fusion styling meets traditional drape for the modern Indian woman who values ease and elegance.', 4200.00, 15, 25, 3, 'Lycra', 'Wine', 'Party', 'Machine', 'Surat', 'Sri Venkateshwara', '380g', '5.5 meters', 1, 'Dry clean recommended.', '/assets/images/products/ruffle-designer-15.jpg', 0, 1, 1, 4.4, 17),

('Digital Print Satin Designer Saree', 'Luxurious satin silk saree with high-definition digital floral prints. The smooth, glossy finish and vibrant colors create an artistic drape with contemporary appeal.', 3800.00, 10, 30, 3, 'Satin Silk', 'Teal', 'Reception', 'Digital Print', 'Bengaluru', 'Sri Venkateshwara', '420g', '5.5 meters', 1, 'Dry clean only. Do not wring.', '/assets/images/products/digital-designer-16.jpg', 0, 0, 1, 4.1, 13),

('Mirror Work Designer Saree', 'Eye-catching designer saree with traditional mirror work (shisha) embroidery. Kutchi artisanship meets modern design sensibility with vibrant colors and geometric patterns.', 6800.00, 12, 15, 3, 'Georgette', 'Turquoise', 'Festival', 'Embroidery', 'Gujarat', 'Sri Venkateshwara', '450g', '5.5 meters', 1, 'Dry clean only. Handle mirrors with care.', '/assets/images/products/mirror-designer-17.jpg', 1, 0, 0, 4.5, 9),

('Ombre Chiffon Designer Saree', 'Dreamy ombre-dyed chiffon saree transitioning from deep navy to soft powder blue. Adorned with scattered pearl beads and a crystal-studded border for a celestial look.', 4800.00, 18, 22, 3, 'Chiffon', 'Navy Blue', 'Evening', 'Machine', 'Delhi', 'Sri Venkateshwara', '300g', '5.5 meters', 1, 'Dry clean only.', '/assets/images/products/ombre-designer-18.jpg', 0, 0, 1, 4.3, 11),

('Kalamkari Designer Saree', 'Hand-painted Kalamkari designer saree with mythological narratives using natural vegetable dyes. Each piece is a canvas of story-telling art from Srikalahasti, Andhra Pradesh.', 5200.00, 5, 18, 3, 'Cotton Silk', 'Beige', 'Cultural', 'Hand Painted', 'Andhra Pradesh', 'Sri Venkateshwara', '380g', '5.5 meters', 1, 'Hand wash with cold water.', '/assets/images/products/kalamkari-designer-19.jpg', 1, 1, 0, 4.7, 21),

-- Bridal Sarees (20-25)
('Heavy Zardosi Bridal Saree', 'Magnificent bridal saree with heavy zardosi embroidery, stone work, and gold thread detailing. The rich pallu and border feature intricate floral patterns fit for royalty.', 25000.00, 5, 8, 4, 'Pure Silk', 'Red', 'Wedding', 'Zardosi', 'Varanasi', 'Sri Venkateshwara', '1200g', '5.5 meters', 1, 'Dry clean only. Store flat.', '/assets/images/products/zardosi-bridal-20.jpg', 1, 1, 0, 4.9, 15),

('Velvet Border Bridal Saree', 'Opulent bridal saree with rich velvet border and gold embroidered motifs. The dual-tone fabric shimmers between crimson and gold, creating a regal appearance.', 18000.00, 8, 10, 4, 'Silk Velvet', 'Crimson', 'Wedding', 'Embroidery', 'Surat', 'Sri Venkateshwara', '900g', '5.5 meters', 1, 'Dry clean only.', '/assets/images/products/velvet-bridal-21.jpg', 1, 0, 1, 4.8, 12),

('Kundan Work Bridal Saree', 'Lavish bridal saree adorned with kundan stone work and cutdana embellishments. The semi-stitched blouse features heavy kundan detailing for a cohesive bridal look.', 22000.00, 10, 6, 4, 'Net Silk', 'Magenta', 'Wedding', 'Stone Work', 'Jaipur', 'Sri Venkateshwara', '1000g', '5.5 meters', 1, 'Dry clean only. Handle stones carefully.', '/assets/images/products/kundan-bridal-22.jpg', 0, 0, 1, 4.7, 7),

('Thread Work Bridal Saree', 'Spectacular bridal saree with dense thread embroidery covering the entire drape. Multi-colored threads create a tapestry effect with peacock and lotus motifs.', 20000.00, 0, 12, 4, 'Organza Silk', 'Rani Pink', 'Wedding', 'Thread Work', 'Lucknow', 'Sri Venkateshwara', '800g', '5.5 meters', 1, 'Dry clean only.', '/assets/images/products/thread-bridal-23.jpg', 0, 1, 0, 4.6, 9),

('Pearl Embellished Bridal Saree', 'Ethereal bridal saree embellished with thousands of tiny pearls and sequins. The ivory base with gold pearl work creates a dreamy, modern bridal aesthetic.', 28000.00, 5, 5, 4, 'Satin Silk', 'Ivory', 'Wedding', 'Pearl Work', 'Hyderabad', 'Sri Venkateshwara', '1100g', '5.5 meters', 1, 'Dry clean only. Do not soak.', '/assets/images/products/pearl-bridal-24.jpg', 1, 0, 1, 5.0, 6),

('Dual Tone Bridal Saree', 'Stunning dual-tone bridal saree that shifts between emerald green and gold. Heavy gold zari pallu with temple motifs and elaborate border for a South Indian bridal look.', 19500.00, 12, 9, 4, 'Pure Silk', 'Emerald Green', 'Wedding', 'Zari', 'Kanchipuram', 'Sri Venkateshwara', '950g', '5.5 meters', 1, 'Dry clean only.', '/assets/images/products/dualtone-bridal-25.jpg', 0, 0, 0, 4.5, 11),

-- Banarasi Sarees (26-31)
('Pure Banarasi Brocade Saree', 'Authentic Banarasi brocade saree with all-over gold jaal work and ornate pallu. Woven on traditional handlooms of Varanasi using centuries-old techniques.', 14000.00, 10, 12, 5, 'Pure Silk', 'Royal Blue', 'Wedding', 'Brocade', 'Uttar Pradesh', 'Sri Venkateshwara', '750g', '5.5 meters', 1, 'Dry clean only.', '/assets/images/products/banarasi-brocade-26.jpg', 1, 1, 0, 4.8, 28),

('Banarasi Organza Saree', 'Lightweight Banarasi organza saree with gold zari bootis and scalloped border. The sheer fabric with Banarasi weaving creates an airy yet luxurious drape.', 7500.00, 15, 20, 5, 'Organza', 'Lavender', 'Party', 'Banarasi', 'Uttar Pradesh', 'Sri Venkateshwara', '400g', '5.5 meters', 1, 'Dry clean recommended.', '/assets/images/products/banarasi-organza-27.jpg', 0, 0, 1, 4.4, 16),

('Banarasi Tanchoi Saree', 'Refined Banarasi Tanchoi saree with intricate single and double warp weaving. The subtle self-patterns and satin finish make it a versatile choice for multiple occasions.', 9800.00, 8, 18, 5, 'Tanchoi Silk', 'Dusty Rose', 'Reception', 'Tanchoi', 'Uttar Pradesh', 'Sri Venkateshwara', '550g', '5.5 meters', 1, 'Dry clean only.', '/assets/images/products/banarasi-tanchoi-28.jpg', 0, 1, 0, 4.5, 14),

('Banarasi Cutwork Saree', 'Contemporary Banarasi saree with modern cutwork embroidery on classic silk base. The fusion of traditional Banarasi weave with contemporary design appeals to the modern bride.', 11500.00, 5, 14, 5, 'Silk', 'Mint Green', 'Festival', 'Cutwork', 'Uttar Pradesh', 'Sri Venkateshwara', '600g', '5.5 meters', 1, 'Dry clean only.', '/assets/images/products/banarasi-cutwork-29.jpg', 1, 0, 1, 4.6, 10),

('Banarasi Georgette Saree', 'Lightweight Banarasi georgette saree perfect for summer weddings. The soft georgette fabric with traditional Banarasi gold zari work offers comfort without compromising on elegance.', 6200.00, 20, 28, 5, 'Georgette', 'Coral', 'Party', 'Banarasi', 'Uttar Pradesh', 'Sri Venkateshwara', '350g', '5.5 meters', 1, 'Dry clean or gentle hand wash.', '/assets/images/products/banarasi-georgette-30.jpg', 0, 0, 0, 4.2, 20),

('Banarasi Katan Silk Saree', 'Premium Banarasi Katan silk saree with dense floral jaal and resham work. The pure twisted silk threads create exceptional durability and a rich, heavy drape.', 16000.00, 0, 8, 5, 'Katan Silk', 'Burgundy', 'Wedding', 'Handloom', 'Uttar Pradesh', 'Sri Venkateshwara', '700g', '5.5 meters', 1, 'Dry clean only. Avoid folding on zari.', '/assets/images/products/banarasi-katan-31.jpg', 0, 1, 0, 4.9, 7),

-- Kanjivaram Sarees (32-37)
('Traditional Kanjivaram Silk Saree', 'Classic Kanjivaram silk saree with temple border and rich pallu in contrasting colors. Woven with pure mulberry silk and genuine gold zari from Kanchipuram.', 18500.00, 5, 10, 6, 'Pure Silk', 'Red & Gold', 'Wedding', 'Kanjivaram', 'Tamil Nadu', 'Sri Venkateshwara', '800g', '5.5 meters', 1, 'Dry clean only. Store with silica gel.', '/assets/images/products/kanjivaram-traditional-32.jpg', 1, 1, 0, 4.9, 32),

('Soft Silk Kanjivaram Saree', 'Modern soft silk Kanjivaram saree with contemporary color palette. The lighter weight silk makes it easy to drape while retaining the signature Kanjivaram richness.', 8500.00, 12, 22, 6, 'Soft Silk', 'Teal', 'Festival', 'Kanjivaram', 'Tamil Nadu', 'Sri Venkateshwara', '500g', '5.5 meters', 1, 'Dry clean recommended.', '/assets/images/products/kanjivaram-soft-33.jpg', 0, 0, 1, 4.4, 18),

('Kanjivaram Bridal Silk Saree', 'Grand Kanjivaram bridal saree with wide temple border and peacock motif pallu. This is the quintessential South Indian bridal saree, symbolizing prosperity and elegance.', 32000.00, 0, 5, 6, 'Pure Silk', 'Maroon & Gold', 'Wedding', 'Kanjivaram', 'Tamil Nadu', 'Sri Venkateshwara', '1000g', '5.5 meters', 1, 'Dry clean only.', '/assets/images/products/kanjivaram-bridal-34.jpg', 1, 0, 0, 5.0, 5),

('Kanjivaram Checks Saree', 'Elegant Kanjivaram saree with all-over checks pattern and contrast border. A versatile piece that works equally well for temple visits, festivals, and formal gatherings.', 12000.00, 10, 16, 6, 'Pure Silk', 'Purple & Gold', 'Festival', 'Kanjivaram', 'Tamil Nadu', 'Sri Venkateshwara', '650g', '5.5 meters', 1, 'Dry clean only.', '/assets/images/products/kanjivaram-checks-35.jpg', 0, 1, 0, 4.6, 14),

('Kanjivaram Tissue Saree', 'Lightweight Kanjivaram tissue silk saree with a shimmering gold base. The translucent quality of tissue silk combined with traditional Kanjivaram weaving creates a unique ethereal drape.', 9500.00, 15, 18, 6, 'Tissue Silk', 'Gold', 'Reception', 'Kanjivaram', 'Tamil Nadu', 'Sri Venkateshwara', '450g', '5.5 meters', 1, 'Dry clean only. Handle with care.', '/assets/images/products/kanjivaram-tissue-36.jpg', 0, 0, 1, 4.3, 12),

('Kanjivaram Border Saree', 'Striking Kanjivaram saree with extra-wide contrast border and minimal body design. The bold border featuring temple gopuram motifs becomes the statement piece of this elegant saree.', 14500.00, 8, 13, 6, 'Pure Silk', 'Navy & Copper', 'Wedding', 'Kanjivaram', 'Tamil Nadu', 'Sri Venkateshwara', '700g', '5.5 meters', 1, 'Dry clean only.', '/assets/images/products/kanjivaram-border-37.jpg', 0, 0, 0, 4.7, 9),

-- Party Wear Sarees (38-43)
('Shimmer Georgette Party Saree', 'Dazzling shimmer georgette saree with crystal-embellished border. The fabric has a built-in metallic sheen that catches every light for a glamorous party look.', 3500.00, 25, 35, 7, 'Shimmer Georgette', 'Rose Gold', 'Party', 'Machine', 'Surat', 'Sri Venkateshwara', '350g', '5.5 meters', 1, 'Dry clean only.', '/assets/images/products/shimmer-party-38.jpg', 0, 1, 1, 4.2, 26),

('Net Embroidery Party Saree', 'Elegant net saree with thread and sequence embroidery throughout. The see-through net fabric with dense embroidery creates a layered, sophisticated party look.', 4200.00, 20, 28, 7, 'Net', 'Wine', 'Party', 'Embroidery', 'Delhi', 'Sri Venkateshwara', '380g', '5.5 meters', 1, 'Dry clean only.', '/assets/images/products/net-party-39.jpg', 0, 0, 1, 4.4, 15),

('Satin Silk Party Saree', 'Glossy satin silk party saree with printed floral motifs and contrast blouse. The smooth drape and rich sheen of satin silk make it ideal for cocktail and evening events.', 3200.00, 15, 40, 7, 'Satin Silk', 'Emerald', 'Party', 'Print', 'Mumbai', 'Sri Venkateshwara', '360g', '5.5 meters', 1, 'Dry clean recommended.', '/assets/images/products/satin-party-40.jpg', 0, 0, 0, 4.0, 18),

('Lycra Pre-Draped Party Saree', 'Ready-to-wear pre-draped lycra saree with attached pleats. Modern convenience meets traditional elegance — just step in and go. Perfect for the busy contemporary woman.', 2800.00, 30, 50, 7, 'Lycra', 'Black', 'Party', 'Machine', 'Surat', 'Sri Venkateshwara', '300g', 'Pre-draped', 0, 'Hand wash. Air dry.', '/assets/images/products/lycra-party-41.jpg', 0, 1, 1, 4.5, 34),

('Velvet Party Saree', 'Rich velvet saree with stone work border and tassel pallu. The plush velvet fabric in deep jewel tones creates a luxurious winter party wear option.', 5800.00, 10, 15, 7, 'Velvet', 'Sapphire Blue', 'Party', 'Stone Work', 'Jaipur', 'Sri Venkateshwara', '500g', '5.5 meters', 1, 'Dry clean only.', '/assets/images/products/velvet-party-42.jpg', 1, 0, 0, 4.6, 8),

('Cocktail Saree with Belt', 'Fashion-forward cocktail saree with an attached embellished belt. This contemporary drape style features a pre-stitched pallu and a statement belt for a modern silhouette.', 4500.00, 18, 20, 7, 'Crepe', 'Champagne', 'Party', 'Machine', 'Mumbai', 'Sri Venkateshwara', '350g', '5.5 meters', 1, 'Dry clean only.', '/assets/images/products/cocktail-party-43.jpg', 0, 0, 1, 4.3, 12),

-- Casual Sarees (44-50)
('Printed Chiffon Daily Wear Saree', 'Light and flowy printed chiffon saree for everyday elegance. The abstract print pattern and easy drape make it perfect for office and casual outings.', 1200.00, 10, 80, 8, 'Chiffon', 'Sky Blue', 'Daily Wear', 'Print', 'Surat', 'Sri Venkateshwara', '250g', '5.5 meters', 1, 'Machine washable.', '/assets/images/products/chiffon-casual-44.jpg', 0, 0, 0, 3.8, 40),

('Linen Blend Casual Saree', 'Premium linen blend saree with minimalist silver zari border. The breathable fabric and understated elegance make it a wardrobe essential for the discerning professional.', 2500.00, 5, 45, 8, 'Linen', 'Sage Green', 'Office', 'Handloom', 'West Bengal', 'Sri Venkateshwara', '280g', '5.5 meters', 1, 'Machine wash cold. Light iron.', '/assets/images/products/linen-casual-45.jpg', 0, 1, 1, 4.3, 22),

('Crepe Printed Casual Saree', 'Versatile crepe saree with contemporary geometric prints. The wrinkle-resistant fabric and modern patterns make it ideal for travel and everyday styling.', 1500.00, 15, 65, 8, 'Crepe', 'Mustard', 'Casual', 'Print', 'Surat', 'Sri Venkateshwara', '260g', '5.5 meters', 1, 'Machine washable.', '/assets/images/products/crepe-casual-46.jpg', 0, 0, 0, 3.9, 28),

('Mul Cotton Casual Saree', 'Soft mul cotton saree with hand-block printed motifs in natural dyes. The earthy colors and traditional block printing technique create an artisanal appeal.', 1800.00, 8, 55, 8, 'Mul Cotton', 'Indigo', 'Casual', 'Block Print', 'Rajasthan', 'Sri Venkateshwara', '220g', '5.5 meters', 1, 'Hand wash. Colors may vary slightly.', '/assets/images/products/mul-casual-47.jpg', 0, 0, 1, 4.1, 19),

('Georgette Daily Wear Saree', 'Flowing georgette saree with delicate lace border and subtle floral prints. An easy-to-maintain saree that transitions seamlessly from office to evening outings.', 1600.00, 12, 70, 8, 'Georgette', 'Peach', 'Daily Wear', 'Machine', 'Surat', 'Sri Venkateshwara', '270g', '5.5 meters', 1, 'Machine wash gentle.', '/assets/images/products/georgette-casual-48.jpg', 0, 1, 0, 4.0, 35),

('Kota Doria Casual Saree', 'Airy Kota Doria saree with checked pattern and zari border. The distinctive square-check weave of Kota creates a transparent, extremely lightweight fabric ideal for hot climates.', 2200.00, 10, 40, 8, 'Kota Doria', 'Light Pink', 'Casual', 'Kota', 'Rajasthan', 'Sri Venkateshwara', '200g', '5.5 meters', 1, 'Hand wash. Air dry.', '/assets/images/products/kota-casual-49.jpg', 0, 0, 0, 4.2, 13),

('Art Silk Casual Saree', 'Affordable art silk saree with rich look and easy maintenance. The vibrant color combinations and trendy designs offer a premium look at an accessible price point.', 999.00, 20, 100, 8, 'Art Silk', 'Orange', 'Casual', 'Machine', 'Surat', 'Sri Venkateshwara', '300g', '5.5 meters', 1, 'Machine washable.', '/assets/images/products/artsilk-casual-50.jpg', 0, 0, 1, 3.7, 45);

-- =============================================
-- SEED DATA: Coupons
-- =============================================
INSERT INTO coupons (coupon_code, description, discount_percentage, min_order_amount, max_discount_amount, usage_limit, is_active, expiry_date) VALUES
('WELCOME10', 'Welcome discount for new customers', 10.00, 1000.00, 500.00, 1000, 1, '2027-12-31'),
('FESTIVE20', 'Festive season special discount', 20.00, 3000.00, 2000.00, 500, 1, '2027-03-31'),
('SILK15', 'Special discount on silk sarees', 15.00, 5000.00, 3000.00, 200, 1, '2027-06-30'),
('BRIDAL25', 'Bridal collection discount', 25.00, 10000.00, 5000.00, 100, 1, '2027-12-31'),
('FREESHIP', 'Free shipping on orders above Rs 2000', 100.00, 2000.00, 150.00, 500, 1, '2027-06-30');

-- =============================================
-- SEED DATA: Banners
-- =============================================
INSERT INTO banners (title, subtitle, image, link, position, is_active) VALUES
('Grand Wedding Collection', 'Discover our exclusive bridal sarees crafted for your special day', '/assets/images/banners/banner-wedding.jpg', '/products.html?category=4', 1, 1),
('Kanjivaram Heritage', 'Authentic Kanjivaram silk sarees from the looms of Kanchipuram', '/assets/images/banners/banner-kanjivaram.jpg', '/products.html?category=6', 2, 1),
('Summer Cotton Collection', 'Stay cool and elegant with our handpicked cotton saree collection', '/assets/images/banners/banner-cotton.jpg', '/products.html?category=2', 3, 1),
('Festive Season Sale', 'Up to 30% off on select designer and party wear sarees', '/assets/images/banners/banner-sale.jpg', '/products.html?occasion=Festival', 4, 1);
