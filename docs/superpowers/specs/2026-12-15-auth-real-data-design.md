# Thiết kế: Nghiệp vụ Đăng nhập / Đăng ký với dữ liệu thật

Ngày: 2026-12-15. Trạng thái: chờ chủ dự án duyệt.

## 1. Mục đích và lý do

Trang Đăng nhập / Đăng ký hiện gọi API nhưng sai contract, và backend `AccountService`
là stub ném `NOT_IMPLEMENTED` (TODO F01/F02). Mục tiêu: nghiệp vụ auth chạy thật
end-to-end (đăng ký → đăng nhập → refresh → logout → phân quyền), theo quyết định
của chủ dự án ngày 2026-12-15.

## 2. Phát hiện từ khảo sát code (quan trọng)

| # | Phát hiện | Hệ quả |
|---|-----------|--------|
| 1 | `AccountService` toàn stub (`TODO F01/F02`) | Phải **implement backend** (chủ dự án đã đồng ý sửa backend trong chat) |
| 2 | `SecurityConfig` permit `/api/auth/**` nhưng controller là `/api/v1/auth/**`; các rule admin/seller/customer cũng thiếu `/v1` | Bug: login 401, `/api/v1/admin/**` rơi vào `anyRequest().authenticated()` — phải sửa **toàn bộ** matcher sang `/api/v1/**` |
| 2b | `application.yml:86` đặt `server.servlet.context-path: /api` trong khi controller đã có `/api/v1/...` | URL thật là `/api/api/v1/...` → 404. Bỏ context-path, giữ nguyên path controller |
| 2c | `JwtTokenProvider` dựng HMAC SecretKey từ byte RSA rồi ký "RS256" → ném lỗi runtime | Sửa: dùng trực tiếp `RSAPrivateKey`/`RSAPublicKey` từ JwtProperties |
| 3 | Bảng `refresh_token` có sẵn: `token_hash`, `expires_at`, `revoked_at`, `replaced_by_token_hash` (entity/repository chưa có — phải tạo) | Rotation + reuse-detection thiết kế sẵn, chỉ cần dùng |
| 4 | Bảng `oauth2_account` có sẵn (`provider_user_id` = google_sub) | Google OAuth dùng table này |
| 5 | jjwt (api/impl/jackson) đã có trong pom | Verify Google ID token qua JWKS của Google, **không cần thêm dependency** |
| 6 | Frontend lưu access token + role vào localStorage | Chuyển sang **access token chỉ trong memory** (quyết định chủ dự án) |
| 7 | Frontend LoginPage/RegisterPage đón `{accessToken, role}` — sai contract | Phải sửa theo `LoginResponse` thật |

## 3. Quyết định của chủ dự án (không đổi)

1. **Refresh token**: httpOnly cookie do backend set (Secure, SameSite, Path chỉ cho
   endpoint auth), có **refresh token rotation**. Access token chỉ nằm trong memory.
2. **Kiểm thử**: docker-compose với project name riêng + database test riêng, không
   đụng dữ liệu thật, test xong `down -v`. Test: login, refresh (kể cả token hết hạn
   và dùng lại token cũ sau rotation), logout, quyền ADMIN (200/401/403).
3. **Google**: làm thật bằng Google Identity Services → gửi ID token tới backend;
   backend xác minh, tạo/liên kết user (lưu google_sub, chỉ nhận `email_verified`),
   cấp token như đăng nhập thường, **không bao giờ cấp quyền ADMIN**. Client ID từ
   biến môi trường; chưa cấu hình thì ẩn nút.
4. **Admin seed**: seed qua ApplicationRunner từ env `SEED_ADMIN_EMAIL` +
   `SEED_ADMIN_PASSWORD` (BCrypt, chỉ tạo khi chưa có ADMIN, không hardcode mật
   khẩu, không commit env). Đã kiểm tra: **backend chưa có seed nào**.
5. Xóa nút "Đăng nhập Admin (Dev)".

## 4. Thiết kế chi tiết

### 4.1 Backend (Spring Boot, `/api/v1`)

**Sửa `SecurityConfig`**: permitAll cho `/api/v1/auth/register`, `/login`,
`/refresh`, `/logout`, `/oauth2/google`.

**Implement `AccountService` (TDD):**

- `register({email, phone?, password, fullName})`
  - Chặn trùng email/SĐT → `RESOURCE_ALREADY_EXISTS` (409, tiếng Việt ở FE)
  - BCrypt mật khẩu, tạo user status ACTIVE + role CUSTOMER
  - Trả `{userId, email, message}`. Xác thực email/SMS: để TODO sau (không chặn đăng nhập)
- `login({email, password, rememberMe?})`
  - Tìm theo email **hoặc** SĐT; sai → 401 `INVALID_CREDENTIALS`
  - User BANNED → 403
  - Access token: JWT RS256, hạn 15 phút (claim `auth` giữ nguyên như filter hiện có)
  - Refresh token: chuỗi random 256-bit, **chỉ lưu SHA-256 hash** vào `refresh_token`,
    hạn 7 ngày (rememberMe=false) / 30 ngày (true) — thêm property TTL rememberMe
    vào `application.yml`
  - Set cookie: `refresh_token=<token>; HttpOnly; Secure; SameSite=Lax;
    Path=/api/v1/auth; Max-Age=<tùy rememberMe>`
    *(ghi chú: chủ dự án nêu `Path=/auth/refresh`; tôi chọn `/api/v1/auth` để cookie
    được gửi cho cả login/refresh/logout — đúng ý "chỉ endpoint auth")*
  - Update `last_login_at`
- `refresh()` — đọc cookie (không nhận body token nữa)
  - Hash → tra DB: hết hạn hoặc không tồn tại → 401 + clear cookie
  - **Reuse detection**: token đã `revoked_at` → revoke toàn bộ chuỗi refresh token
    của user đó (phòng đánh cắp token), 401
  - Hợp lệ → **rotation**: revoke cũ + ghi `replaced_by_token_hash`, cấp access mới
    + refresh mới + Set-Cookie mới
  - DTO `RefreshRequest` bỏ đi; đọc từ `@CookieValue`
- `logout()` — đọc cookie, revoke, clear cookie (`Max-Age=0`)
- `LoginResponse` giữ nguyên shape: `{accessToken, refreshToken, expiresIn, user}` —
  `refreshToken` trong body sẽ **bỏ** (chỉ nằm trong cookie)

**Google OAuth `POST /api/v1/auth/oauth2/google`:**

- Body: `{provider: "GOOGLE", idToken}` (DTO đã có)
- Verify bằng JWKS của Google (`https://www.googleapis.com/oauth2/v3/certs`) qua
  `io.jsonwebtoken.security.Jwks` (jjwt 0.12 có sẵn): backend tự GET JWKS
  (RestClient), **chọn key theo `kid` trong header token**, cache in-memory,
  gặp `kid` chưa có thì fetch lại một lần (rotation của Google); issuer
  `https://accounts.google.com`, audience = `GOOGLE_OAUTH_CLIENT_ID` (env).
  Thiếu env → 400 và FE ẩn nút
- Chỉ chấp nhận `email_verified=true`; ngược lại 400
- Tìm `oauth2_account (GOOGLE, google_sub)` → có thì đăng nhập; chưa có thì tìm user
  theo email để **liên kết**, không có email nào thì tạo user mới (password_hash NULL,
  email_verified=true theo Google) + role CUSTOMER
- Cấp access token + cookie như login (không bao giờ gán ADMIN)

**Seed ADMIN (ApplicationRunner):**

- Chỉ chạy khi có đủ env `SEED_ADMIN_EMAIL` + `SEED_ADMIN_PASSWORD`
- Nếu chưa tồn tại user có role ADMIN → tạo user ACTIVE + role ADMIN (BCrypt)
- Idempotent; không log mật khẩu; env không commit (đưa vào `.env.example` dạng trống)

### 4.2 Frontend (React + TS)

**`client.ts`:**
- Access token giữ ở biến module-level (memory); `Authorization: Bearer` gắn từ đó
- Mọi fetch thêm `credentials: 'include'` (gửi/nhận cookie)
- Khi 401 (trừ chính endpoint auth): gọi `/auth/refresh` một lần (hàng đợi các
  request 401 cùng lúc), thành công → retry request gốc; thất bại → clear session
  + phát event để AuthContext logout

**`AuthContext`:**
- State: `accessToken` (memory), `user {id, fullName, avatarUrl}`, `role`
- `role` = map từ `user.roles[]`, ưu tiên ADMIN > SELLER > CUSTOMER
- Khởi động: gọi `/auth/refresh` (cookie có sẵn) → thành công thì khôi phục phiên;
  thất bại → trạng thái khách (im lặng, không lỗi)
- `login(user)` lưu từ `LoginResponse.user`; `logout()` gọi `POST /auth/logout` rồi clear

**`LoginPage`:**
- Gửi `{email, password, rememberMe}` — SĐT cũng gửi vào field `email`
  (backend chú thích "or phone")
- Lỗi tiếng Việt theo `code`: `INVALID_CREDENTIALS` → "Email/SĐT hoặc mật khẩu
  không đúng"; `ACCOUNT_LOCKED` → "Tài khoản đã bị khóa"; mạng/lỗi khác → thông báo
  chung. Hiện `message` chi tiết nếu backend trả kèm `details`
- Xóa nút dev admin
- Google: script Google Identity Services; render nút chỉ khi
  `import.meta.env.VITE_GOOGLE_CLIENT_ID` có giá trị; callback → POST `/oauth2/google`

**`RegisterPage`:**
- Giữ nguyên form Figma (một ô "Email/SĐT"): phát hiện phía client — có `@` → gửi
  vào `email`, toàn số → gửi vào `phone` *(quyết định của tôi: tôn trọng thiết kế
  Figma, không tách thành 2 ô)*
- Gửi `{email?, phone?, password, fullName}`; confirm password + terms chỉ validate
  phía client; bỏ logic tự đăng nhập hiện có
- Lỗi `RESOURCE_ALREADY_EXISTS` → "Email hoặc số điện thoại đã được đăng ký";
  `ACCOUNT_LOCKED` → "Tài khoản đã bị khóa" *(tên code thật trong ErrorCode, không
  phải USER_BANNED)*
- Thành công → điều hướng `/login?registered=1`, LoginPage hiện banner
  "Đăng ký thành công, hãy đăng nhập" (backend không trả token nên không tự login)

### 4.3 Kiểm thử (TDD, hai tầng)

**Tầng 1 — Test tự động (Testcontainers, pom đã có dep nhưng chưa có thư mục test):**
- Tạo `backend/src/test/` từ đầu: base class Testcontainers MySQL 8, `@ActiveProfiles("test")`
- Chạy nhanh, không cần docker-compose; đây là test chạy khi code (rule 2)

**Tầng 2 — E2E bằng docker-compose riêng (đúng yêu cầu chủ dự án):**
- `docker-compose.test.yml` (override, không đụng file gốc): chạy bằng
  `docker compose -p shopflow-auth-test -f docker-compose.yml -f docker-compose.test.yml up`
  - **Bắt buộc override/xóa `container_name`** của cả 3 service (file gốc đặt cứng
    `shopflow-mysql/backend/frontend`; `-p` không namespace container_name → đụng
    nhau khi compose dev đang chạy)
  - DB riêng `shopflow_test`, port lệch (MySQL 3307, backend 8081) tránh đụng môi
    trường thật
  - JWT keys + `SEED_ADMIN_EMAIL/PASSWORD` truyền qua biến môi trường phiên
  - Xong: `docker compose -p shopflow-auth-test down -v`
- **Test backend** (JUnit + MockMvc/Testcontainers — viết TRƯỚC code theo rule 2):
  1. Đăng ký thành công / trùng email → 409
  2. Đăng nhập đúng → 200 + cookie Set-Cookie HttpOnly; sai mật khẩu → 401
  3. Refresh hợp lệ → token mới khác cũ (rotation)
  4. Refresh bằng token cũ sau rotation → 401 (reuse detection, chuỗi bị revoke)
  5. Token hết hạn → 401
  6. Logout → refresh sau đó → 401
  7. ADMIN seed: login admin → `GET /api/v1/admin/**` 200; customer gọi endpoint
     admin → 403; không token → 401
  8. Google: thiếu `GOOGLE_OAUTH_CLIENT_ID` → 400
- **Test frontend** (thêm Vitest — viết trước): AuthContext map roles, client
  refresh-once-then-retry, RegisterPage validate confirm password

### 4.4 Phạm vi ngoài (không làm)

- Xác thực email/SMS thật khi đăng ký (chỉ để TODO)
- "Quên mật khẩu?" (F-link riêng, chưa có endpoint backend)
- Google nút chỉ hiện khi có Client ID; không cấu hình OAuth consent screen giúp bạn
- Các trang khác ngoài auth

## 5. Rủi ro và lưu ý

- Cookie `Secure` hoạt động trên `http://localhost` ở Chrome/Firefox hiện đại
  (coi localhost là secure context) — dev không cần HTTPS
- Frontend :5173 → backend :8080 là **same-site** (khác port, cùng host) nên
  `SameSite=Lax` đủ dùng; CORS đã `allowCredentials(true)`
- Chạm vào backend là để thực thi quyết định của chủ dự án trong chat ngày
  2026-12-15 (cookie + rotation, Google thật, seed admin, sửa bug SecurityConfig);
  quy tắc 6 AGENTS.md cần cập nhật khi bạn duyệt thiết kế này

## 6. Thứ tự thực hiện (mỗi phần một lượt, rule 3)

1. **Sửa nền móng** (reviewer bắt buộc, nếu không mọi test sau sai vì lý do khác):
   SecurityConfig toàn bộ matcher sang `/api/v1/**` + bỏ context-path `/api` +
   sửa `JwtTokenProvider` dùng RSA key thật (không HMAC). Viết test đăng ký/đăng
   nhập trước (TDD) → implement `AccountService.register/login`
2. Refresh + rotation + reuse-detection + cookie + logout (TDD)
3. Google OAuth endpoint (TDD, có JWKS kid cache) + seed ADMIN
4. Frontend: thêm Vitest + client.ts memory token + refresh queue
5. Frontend: AuthContext + LoginPage + RegisterPage + Google button
6. docker-compose.test.yml + chạy e2e trên môi trường test, `down -v`
