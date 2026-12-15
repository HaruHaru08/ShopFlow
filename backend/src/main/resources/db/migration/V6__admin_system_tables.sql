-- Flyway Migration V6: Admin & System Tables (5 tables)
-- Module: admin, system
-- Features: F44, F45, F46, F47, F51, F52

-- 1. admin_action_log (F44, F45, F46) - nhật ký hành động admin
CREATE TABLE admin_action_log (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    actor_id BIGINT NOT NULL,
    actor_role VARCHAR(20),
    shop_id BIGINT NULL,
    action VARCHAR(100) NOT NULL, -- USER_BAN, SHOP_SUSPEND, ORDER_FORCE_CANCEL, etc.
    entity_type VARCHAR(50), -- USER, SHOP, ORDER, PRODUCT
    entity_id BIGINT,
    old_value TEXT,
    new_value TEXT,
    reason VARCHAR(500),
    metadata JSON,
    ip_address VARCHAR(45),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (actor_id) REFERENCES app_user(id) ON DELETE RESTRICT,
    INDEX idx_admin_log_admin_time (actor_id, created_at),
    INDEX idx_admin_log_target (entity_type, entity_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. rate_limit_bucket (F47) - token bucket cho rate limiting
CREATE TABLE rate_limit_bucket (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    key_hash VARCHAR(64) NOT NULL UNIQUE, -- SHA256(key)
    key_prefix VARCHAR(50) NOT NULL, -- API_LOGIN, API_CHECKOUT, etc.
    tokens INT NOT NULL DEFAULT 100,
    max_tokens INT NOT NULL DEFAULT 100,
    refill_rate_per_sec DECIMAL(10,2) NOT NULL DEFAULT 1.00,
    last_refill_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_rate_limit_prefix (key_prefix)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. system_config (F51) - cấu hình hệ thống
CREATE TABLE system_config (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    config_key VARCHAR(100) NOT NULL UNIQUE,
    config_value TEXT NOT NULL,
    value_type VARCHAR(20) NOT NULL DEFAULT 'STRING', -- STRING, INT, BOOL, JSON
    description VARCHAR(500),
    is_public BOOLEAN NOT NULL DEFAULT FALSE, -- có trả về cho frontend không
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. idempotency_key (F23, F32, F33) - khóa idempotency cho checkout & webhook
CREATE TABLE idempotency_key (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    key_hash VARCHAR(64) NOT NULL UNIQUE, -- SHA256(key)
    scope VARCHAR(50) NOT NULL, -- CHECKOUT, PAYMENT_WEBHOOK, etc.
    request_hash VARCHAR(64) NOT NULL, -- SHA256(request body)
    response_status INT,
    response_body JSON,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_idempotency_expires (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. scheduled_job_log (F30, F47 cleanup) - log các job @Scheduled
CREATE TABLE scheduled_job_log (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    job_name VARCHAR(100) NOT NULL, -- AUTO_CANCEL_ORDERS, CLEANUP_IDEMPOTENCY, etc.
    status VARCHAR(20) NOT NULL, -- STARTED, SUCCESS, FAILED
    processed_count INT NOT NULL DEFAULT 0,
    error_message TEXT,
    started_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    finished_at TIMESTAMP NULL,
    INDEX idx_job_log_name_time (job_name, started_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Seed system configs
INSERT INTO system_config (config_key, config_value, value_type, description, is_public) VALUES
('auto_cancel_pending_payment_hours', '24', 'INT', 'Tự động hủy đơn chờ thanh toán sau bao nhiêu giờ (F30)', TRUE),
('auto_cancel_confirmed_hours', '48', 'INT', 'Tự động hủy đơn đã xác nhận nhưng chưa ship sau bao nhiêu giờ', TRUE),
('stock_reservation_ttl_minutes', '15', 'INT', 'Thời gian giữ hàng khi checkout (phút)', TRUE),
('platform_commission_default_rate', '5.00', 'DECIMAL', 'Hoa hồng mặc định (%)', TRUE),
('max_images_per_product', '10', 'INT', 'Số ảnh tối đa một sản phẩm', TRUE),
('max_sku_per_product', '100', 'INT', 'Số SKU tối đa một sản phẩm', TRUE),
('rate_limit_login_per_15min', '10', 'INT', 'Giới hạn đăng nhập / 15 phút', TRUE),
('rate_limit_checkout_per_min', '30', 'INT', 'Giới hạn checkout / phút', TRUE),
('vietqr_merchant_id', '', 'STRING', 'Merchant ID VietQR', FALSE),
('payos_client_id', '', 'STRING', 'PayOS Client ID', FALSE),
('payos_api_key', '', 'STRING', 'PayOS API Key', FALSE),
('payos_checksum_key', '', 'STRING', 'PayOS Checksum Key', FALSE);