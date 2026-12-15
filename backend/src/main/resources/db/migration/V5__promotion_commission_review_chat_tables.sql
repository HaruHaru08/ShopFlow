-- Flyway Migration V5: Promotion, Commission, Review, Chat Tables (7 tables)
-- Module: promotion, commission, review, chat
-- Features: F33, F34, F35, F36, F37, F38, F39, F40, F41, F42, F43, F53, F54, F55, F56, F57, F58, F59, F60, F61

-- 1. shop_voucher (F34, F35) - mã giảm giá do shop phát hành
CREATE TABLE shop_voucher (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    shop_id BIGINT NOT NULL,
    code VARCHAR(50) NOT NULL,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(20) NOT NULL, -- PERCENT, FIXED_AMOUNT, FREE_SHIP
    value BIGINT NOT NULL, -- % hoặc VND
    min_order_amount BIGINT NOT NULL DEFAULT 0,
    max_discount_amount BIGINT, -- giới hạn giảm tối đa
    usage_limit INT, -- tổng lượt dùng
    usage_limit_per_user INT NOT NULL DEFAULT 1,
    used_count BIGINT NOT NULL DEFAULT 0,
    start_at TIMESTAMP NOT NULL,
    end_at TIMESTAMP NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE', -- ACTIVE, EXPIRED, EXHAUSTED, DISABLED
    applicable_type VARCHAR(20) NOT NULL DEFAULT 'ALL', -- ALL, CATEGORY, PRODUCT
    applicable_ids JSON, -- category_ids hoặc product_ids
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (shop_id) REFERENCES shop(id) ON DELETE CASCADE,
    UNIQUE KEY uk_shop_voucher_code (shop_id, code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. platform_voucher (F58, F59) - voucher sàn
CREATE TABLE platform_voucher (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(20) NOT NULL, -- PERCENT, FIXED_AMOUNT, FREE_SHIP
    value BIGINT NOT NULL,
    min_order_amount BIGINT NOT NULL DEFAULT 0,
    max_discount_amount BIGINT,
    usage_limit INT,
    usage_limit_per_user INT NOT NULL DEFAULT 1,
    used_count BIGINT NOT NULL DEFAULT 0,
    start_at TIMESTAMP NOT NULL,
    end_at TIMESTAMP NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    applicable_shops JSON, -- null = tất cả shop
    stackable_with_shop_voucher BOOLEAN NOT NULL DEFAULT TRUE, -- F38 quy tắc cộng dồn
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. voucher_usage (F35, F59)
CREATE TABLE voucher_usage (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    voucher_type VARCHAR(20) NOT NULL, -- SHOP, PLATFORM
    voucher_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    checkout_order_id BIGINT NOT NULL,
    discount_amount BIGINT NOT NULL,
    used_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_voucher_usage_user_voucher (user_id, voucher_type, voucher_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. commission_rate (F39) - cấu hình hoa hồng theo danh mục
CREATE TABLE commission_rate (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    category_id BIGINT NOT NULL,
    rate DECIMAL(5,2) NOT NULL, -- %
    effective_from DATE NOT NULL,
    effective_to DATE NULL,
    created_by BIGINT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES category(id) ON DELETE CASCADE,
    UNIQUE KEY uk_commission_cat_date (category_id, effective_from)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. commission_ledger (F40, F41, F42, F43) - sổ hoa hồng
CREATE TABLE commission_ledger (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    shop_id BIGINT NOT NULL,
    shop_order_id BIGINT NOT NULL,
    order_item_id BIGINT NOT NULL,
    gross_amount BIGINT NOT NULL, -- tiền hàng
    commission_rate DECIMAL(5,2) NOT NULL,
    commission_amount BIGINT NOT NULL,
    platform_fee BIGINT NOT NULL DEFAULT 0, -- phí sàn khác nếu có
    net_amount BIGINT NOT NULL, -- thực nhận = gross - commission - fee
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING', -- PENDING, SETTLED, REFUNDED
    settled_at TIMESTAMP NULL,
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (shop_id) REFERENCES shop(id) ON DELETE CASCADE,
    FOREIGN KEY (shop_order_id) REFERENCES shop_order(id) ON DELETE RESTRICT,
    FOREIGN KEY (order_item_id) REFERENCES order_item(id) ON DELETE RESTRICT,
    INDEX idx_commission_shop_period (shop_id, period_start, period_end)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. review (F53, F54)
CREATE TABLE review (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    shop_order_id BIGINT NOT NULL,
    order_item_id BIGINT NOT NULL,
    customer_id BIGINT NOT NULL,
    shop_id BIGINT NOT NULL,
    sku_id BIGINT NOT NULL,
    rating TINYINT NOT NULL, -- 1-5
    content TEXT,
    images JSON, -- array of image URLs
    is_anonymous BOOLEAN NOT NULL DEFAULT FALSE,
    seller_reply TEXT,
    replied_at TIMESTAMP NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PUBLISHED', -- PUBLISHED, HIDDEN, DELETED
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (shop_order_id) REFERENCES shop_order(id) ON DELETE CASCADE,
    FOREIGN KEY (order_item_id) REFERENCES order_item(id) ON DELETE CASCADE,
    FOREIGN KEY (customer_id) REFERENCES app_user(id) ON DELETE CASCADE,
    FOREIGN KEY (shop_id) REFERENCES shop(id) ON DELETE CASCADE,
    FOREIGN KEY (sku_id) REFERENCES product_sku(id) ON DELETE RESTRICT,
    UNIQUE KEY uk_review_order_item (shop_order_id, order_item_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. chat_conversation (F56)
CREATE TABLE chat_conversation (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    customer_id BIGINT NOT NULL,
    shop_id BIGINT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE', -- ACTIVE, CLOSED
    last_message_at TIMESTAMP NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES app_user(id) ON DELETE CASCADE,
    FOREIGN KEY (shop_id) REFERENCES shop(id) ON DELETE CASCADE,
    UNIQUE KEY uk_chat_customer_shop (customer_id, shop_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. chat_message (F56, F57)
CREATE TABLE chat_message (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    conversation_id BIGINT NOT NULL,
    sender_id BIGINT NOT NULL,
    sender_role VARCHAR(20) NOT NULL, -- CUSTOMER, SELLER
    type VARCHAR(20) NOT NULL DEFAULT 'TEXT', -- TEXT, IMAGE, PRODUCT_CARD, ORDER_CARD
    content TEXT,
    metadata JSON, -- product_id, order_id, image_url
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    read_at TIMESTAMP NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (conversation_id) REFERENCES chat_conversation(id) ON DELETE CASCADE,
    FOREIGN KEY (sender_id) REFERENCES app_user(id) ON DELETE CASCADE,
    INDEX idx_chat_msg_conv_time (conversation_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;