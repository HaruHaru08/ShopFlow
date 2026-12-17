-- Flyway Migration V3: SKU, Inventory & Stock Tables (6 tables)
-- Module: inventory, catalog
-- Features: F10, F12, F13, F14, F24, F28

-- 1. product_sku (F10, F12)
CREATE TABLE product_sku (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    product_id BIGINT NOT NULL,
    sku_code VARCHAR(100) NOT NULL, -- mã SKU do shop đặt hoặc tự gen
    attributes JSON NOT NULL, -- {"Màu": "Đỏ", "Size": "M"}
    price BIGINT NOT NULL, -- VND integer, giá bán thực tế
    compare_at_price BIGINT NULL, -- giá划线, cho khuyến mãi
    barcode VARCHAR(100) UNIQUE,
    weight_gram INT,
    length_cm INT,
    width_cm INT,
    height_cm INT,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE', -- ACTIVE, INACTIVE
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    FOREIGN KEY (product_id) REFERENCES product(id) ON DELETE CASCADE,
    UNIQUE KEY uk_sku_product_code (product_id, sku_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. inventory (F13, F14, F24, F28)
CREATE TABLE inventory (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    shop_id BIGINT NOT NULL,
    sku_id BIGINT NOT NULL,
    on_hand INT NOT NULL DEFAULT 0, -- tồn kho thực tế
    reserved INT NOT NULL DEFAULT 0, -- đang giữ chờ thanh toán
    available INT GENERATED ALWAYS AS (on_hand - reserved) VIRTUAL, -- có sẵn bán
    wac BIGINT NOT NULL DEFAULT 0, -- Weighted Average Cost (VND integer)
    last_receipt_at TIMESTAMP NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (shop_id) REFERENCES shop(id) ON DELETE CASCADE,
    FOREIGN KEY (sku_id) REFERENCES product_sku(id) ON DELETE CASCADE,
    UNIQUE KEY uk_inventory_shop_sku (shop_id, sku_id),
    CHECK (reserved >= 0 AND on_hand >= reserved)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. stock_movement (F13, F14, F24, F28)
CREATE TABLE stock_movement (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    shop_id BIGINT NOT NULL,
    sku_id BIGINT NOT NULL,
    type VARCHAR(20) NOT NULL, -- RECEIPT, RESERVE, RELEASE, SHIP, RETURN, ADJUSTMENT
    quantity INT NOT NULL, -- dương: tăng, âm: giảm
    on_hand_before INT NOT NULL,
    on_hand_after INT NOT NULL,
    reserved_before INT NOT NULL,
    reserved_after INT NOT NULL,
    reference_type VARCHAR(50), -- PURCHASE_ORDER, SHOP_ORDER, ADJUSTMENT
    reference_id BIGINT,
    note VARCHAR(500),
    created_by BIGINT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (shop_id) REFERENCES shop(id) ON DELETE CASCADE,
    FOREIGN KEY (sku_id) REFERENCES product_sku(id) ON DELETE CASCADE,
    INDEX idx_stock_movement_ref (reference_type, reference_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. purchase_order (F13)
CREATE TABLE purchase_order (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    shop_id BIGINT NOT NULL,
    supplier_name VARCHAR(255),
    status VARCHAR(20) NOT NULL DEFAULT 'DRAFT', -- DRAFT, PENDING, RECEIVED, CANCELLED
    total_amount BIGINT NOT NULL DEFAULT 0,
    expected_at TIMESTAMP NULL,
    received_at TIMESTAMP NULL,
    confirmed_at TIMESTAMP NULL,
    created_by BIGINT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (shop_id) REFERENCES shop(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. purchase_order_item (F13)
CREATE TABLE purchase_order_item (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    purchase_order_id BIGINT NOT NULL,
    sku_id BIGINT NOT NULL,
    quantity INT NOT NULL,
    unit_cost BIGINT NOT NULL, -- VND integer
    received_quantity INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (purchase_order_id) REFERENCES purchase_order(id) ON DELETE CASCADE,
    FOREIGN KEY (sku_id) REFERENCES product_sku(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. stock_reservation (F24, F28) - giữ hàng tạm thời khi checkout
CREATE TABLE stock_reservation (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    shop_id BIGINT NOT NULL,
    sku_id BIGINT NOT NULL,
    shop_order_id BIGINT NOT NULL, -- tham chiếu đến shop_order
    quantity INT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE', -- ACTIVE, RELEASED, CONVERTED
    expires_at TIMESTAMP NOT NULL, -- auto-cancel F30
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    released_at TIMESTAMP NULL,
    FOREIGN KEY (shop_id) REFERENCES shop(id) ON DELETE CASCADE,
    FOREIGN KEY (sku_id) REFERENCES product_sku(id) ON DELETE CASCADE,
    INDEX idx_reservation_order (shop_order_id),
    INDEX idx_reservation_expires (expires_at, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;