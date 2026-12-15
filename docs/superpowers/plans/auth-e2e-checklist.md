# E2E checklist — auth-real-data (Task 6)

Môi trường: `docker compose -p shopflow-auth-test -f docker-compose.test.yml up -d --build`
Backend: http://localhost:8081/api/v1 — DB riêng `shopflow_test` (port host 3307). Xong bắt buộc:
`docker compose -p shopflow-auth-test -f docker-compose.test.yml down -v`

Cách giữ cookie qua các bước (cookie có cờ Secure, không dùng cookie jar):
```bash
TOKEN=$(curl -si ... | grep -i '^set-cookie: refresh_token=' | sed -E 's/.*refresh_token=([^;]+).*/\1/')
curl -s -H "Cookie: refresh_token=$TOKEN" ...
```

## 1. Khởi động & seed
- [ ] Cả 2 container healthy, backend log có Flyway migrate xong, không stacktrace
- [ ] Seed ADMIN chạy đúng 1 lần (log ApplicationRunner), user tồn tại trong DB `shopflow_test`

## 2. Đăng nhập ADMIN (seed)
- [ ] `POST /auth/login` {SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD} → 200, `$.data.accessToken` khác rỗng
- [ ] `$.data.user.roles` chứa "ADMIN"
- [ ] Response có `Set-Cookie: refresh_token=...; HttpOnly; Secure; SameSite=Lax; Path=/api/v1/auth; Max-Age=604800`

## 3. Phân quyền ADMIN
- [ ] Không token → `GET /api/v1/admin/shops` → 401
- [ ] Token ADMIN → `GET /api/v1/admin/shops` → 200
- [ ] Token CUSTOMER (tạo ở mục 4) → `GET /api/v1/admin/shops` → 403
- [ ] Token ADMIN → `GET /api/v1/customer/...` (path customer) → 200 (ADMIN được vào mọi khu)

## 4. Luồng CUSTOMER đầy đủ
- [ ] `POST /auth/register` (email mới) → 200 `$.data.userId`
- [ ] Đăng ký lại cùng email → 409 `$.code=EMAIL_OR_PHONE_ALREADY_REGISTERED`
- [ ] `POST /auth/login` → 200 + cookie (TOKEN_1)
- [ ] `POST /auth/refresh` với TOKEN_1 → 200, accessToken mới; Set-Cookie có TOKEN_2 ≠ TOKEN_1 (rotation)
- [ ] `POST /auth/refresh` LẠI với TOKEN_1 (cũ) → 401; và TOKEN_2 cũng hết hiệu lực (chuỗi bị revoke — verify bằng refresh TOKEN_2 → 401)
- [ ] Đăng nhập lại → TOKEN_3 → `POST /auth/logout` → Set-Cookie `refresh_token=; Max-Age=0`
- [ ] `POST /auth/refresh` với TOKEN_3 sau logout → 401

## 5. Cờ Set-Cookie (mọi response cấp cookie: login/refresh/google)
- [ ] `HttpOnly` xuất hiện
- [ ] `Secure` xuất hiện
- [ ] `SameSite=Lax` (không phải None/Strict)
- [ ] `Path=/api/v1/auth`
- [ ] Max-Age: login thường 604800 (7 ngày); login `rememberMe=true` 2592000 (30 ngày); logout Max-Age=0

## 6. Google OAuth chưa cấu hình
- [ ] `POST /auth/oauth2/google` {idToken: "anything"} → 400 (client id rỗng → chặn sớm, không gọi ra ngoài)

## 7. CORS credentials
- [ ] Preflight: `OPTIONS /auth/login` với `Origin: http://localhost:5173` + `Access-Control-Request-Method: POST` → header `Access-Control-Allow-Origin: http://localhost:5173` (giá trị cụ thể, KHÔNG phải `*`) và `Access-Control-Allow-Credentials: true`
- [ ] Origin lạ `http://evil.example` → response KHÔNG có `Access-Control-Allow-Origin`

## 8. Dọn dẹp
- [ ] `docker compose -p shopflow-auth-test -f docker-compose.test.yml down -v` (xóa cả volume dữ liệu test)
- [ ] Không còn container/volume nào của project test
