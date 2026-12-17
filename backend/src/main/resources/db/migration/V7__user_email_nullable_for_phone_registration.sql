-- F01: cho phép đăng ký chỉ bằng số điện thoại (email có thể NULL).
-- MySQL cho phép nhiều NULL trên cột UNIQUE nên index email hiện có vẫn giữ nguyên.
ALTER TABLE app_user MODIFY COLUMN email VARCHAR(255) NULL;
