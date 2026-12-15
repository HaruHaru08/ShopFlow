-- Flyway Migration V4: Cart, Checkout & Order Tables (8 tables)
-- Module: cart, order
-- Features: F22, F23, F24, F25, F26, F27, F28, F29, F30, F31

-- 1. cart (F22)
CREATE TABLE cart (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES app_user(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. cart_item (F22)
CREATE TABLE cart_item (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    cart_id BIGINT NOT NULL,
    sku_id BIGINT NOT NULL,
    shop_id BIGINT NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    selected BOOLEAN NOT NULL DEFAULT TRUE,
    added_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (cart_id) REFERENCES cart(id) ON DELETE CASCADE,
    FOREIGN KEY (sku_id) REFERENCES product_sku(id) ON DELETE CASCADE,
    FOREIGN KEY (shop_id) REFERENCES shop(id) ON DELETE CASCADE,
    UNIQUE KEY uk_cart_item_cart_sku (cart_id, sku_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. checkout_order (F23) - đơn cha
CREATE TABLE checkout_order (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_code VARCHAR(50) NOT NULL UNIQUE, -- mã đơn cha hiển thị cho khách
    customer_id BIGINT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING_PAYMENT', -- PENDING_PAYMENT, PAID, PARTIALLY_PAID, CANCELLED
    subtotal BIGINT NOT NULL DEFAULT 0, -- tổng tiền hàng
    shipping_fee BIGINT NOT NULL DEFAULT 0,
    discount_amount BIGINT NOT NULL DEFAULT 0,
    platform_voucher_discount BIGINT NOT NULL DEFAULT 0, -- F59
    total_amount BIGINT NOT NULL DEFAULT 0, -- thực thu
    payment_method VARCHAR(20), -- COD, VIETQR, PAYOS
    payment_status VARCHAR(20) NOT NULL DEFAULT 'UNPAID', -- UNPAID, PAID, PARTIAL, REFUNDED
    paid_at TIMESTAMP NULL,
    shipping_address JSON NOT NULL, -- snapshot địa chỉ
    customer_note VARCHAR(500),
    idempotency_key VARCHAR(100) UNIQUE, -- F23 idempotency
    expires_at TIMESTAMP NULL, -- auto-cancel F30
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES app_user(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. shop_order (F23, F25, F26) - đơn con theo shop
CREATE TABLE shop_order (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    checkout_order_id BIGINT NOT NULL,
    shop_id BIGINT NOT NULL,
    order_code VARCHAR(50) NOT NULL, -- mã đơn con
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING', -- PENDING, CONFIRMED, PACKED, SHIPPED, DELIVERED, CANCELLED, RETURNED
    subtotal BIGINT NOT NULL DEFAULT 0,
    shipping_fee BIGINT NOT NULL DEFAULT 0,
    shop_voucher_discount BIGINT NOT NULL DEFAULT 0, -- F34, F35
    platform_voucher_prorated BIGINT NOT NULL DEFAULT 0, -- F59 chia theo tỷ lệ
    commission_rate DECIMAL(5,2) NOT NULL, -- snapshot hoa hồng lúc đặt
    commission_amount BIGINT NOT NULL DEFAULT 0,
    seller_amount BIGINT NOT NULL DEFAULT 0, -- thực nhận người bán
    shipping_address JSON NOT NULL, -- snapshot
    seller_note VARCHAR(500),
    confirmed_at TIMESTAMP NULL,
    packed_at TIMESTAMP NULL,
    shipped_at TIMESTAMP NULL,
    delivered_at TIMESTAMP NULL,
    cancelled_at TIMESTAMP NULL,
    cancel_reason VARCHAR(500),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (checkout_order_id) REFERENCES checkout_order(id) ON DELETE CASCADE,
    FOREIGN KEY (shop_id) REFERENCES shop(id) ON DELETE RESTRICT,
    INDEX idx_shop_order_shop_status (shop_id, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. order_item (F23, F25)
CREATE TABLE order_item (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    shop_order_id BIGINT NOT NULL,
    sku_id BIGINT NOT NULL,
    product_name VARCHAR(255) NOT NULL, -- snapshot
    sku_attributes JSON NOT NULL, -- snapshot
    unit_price BIGINT NOT NULL, -- snapshot giá lúc đặt
    quantity INT NOT NULL,
    total_price BIGINT NOT NULL,
    commission_rate DECIMAL(5,2) NOT NULL, -- snapshot
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (shop_order_id) REFERENCES shop_order(id) ON DELETE CASCADE,
    FOREIGN KEY (sku_id) REFERENCES product_sku(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. order_status_history (F25)
CREATE TABLE order_status_history (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    shop_order_id BIGINT NOT NULL,
    from_status VARCHAR(20),
    to_status VARCHAR(20) NOT NULL,
    changed_by BIGINT,
    note VARCHAR(500),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (shop_order_id) REFERENCES shop_order(id) ON DELETE CASCADE,
    INDEX idx_history_order_time (shop_order_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. payment (F31, F32, F33)
CREATE TABLE payment (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    checkout_order_id BIGINT NOT NULL,
    shop_order_id BIGINT NULL, -- null = thanh toán cho đơn cha (COD toàn bộ)
    method VARCHAR(20) NOT NULL, -- COD, VIETQR, PAYOS
    amount BIGINT NOT NULL, -- VND
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING', -- PENDING, SUCCESS, FAILED, REFUNDED
    transaction_ref VARCHAR(255), -- mã giao dịch từ gateway
    gateway_response JSON, -- response gốc từ gateway
    paid_at TIMESTAMP NULL,
    idempotency_key VARCHAR(100) UNIQUE, -- F32, F33 webhook idempotency
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (checkout_order_id) REFERENCES checkout_order(id) ON DELETE CASCADE,
    FOREIGN KEY (shop_order_id) REFERENCES shop_order(id) ON DELETE SET NULL,
    INDEX idx_payment_ref (transaction_ref)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. shipment (F26)
CREATE TABLE shipment (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    shop_order_id BIGINT NOT NULL,
    carrier VARCHAR(100), -- GHN, GHTK, J&T, Viettel Post
    tracking_number VARCHAR(100),
    shipping_fee BIGINT NOT NULL DEFAULT 0,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING', -- PENDING, PICKED_UP, IN_TRANSIT, DELIVERED, FAILED, RETURNED
    shipped_at TIMESTAMP NULL,
    delivered_at TIMESTAMP NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (shop_order_id) REFERENCES shop_order(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;