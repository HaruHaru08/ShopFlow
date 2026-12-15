# Auth Real-Data Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Nghiệp vụ đăng nhập/đăng ký thật end-to-end: đăng ký → đăng nhập (JWT RS256) → refresh cookie httpOnly có rotation + reuse-detection → logout → phân quyền ADMIN/SELLER/CUSTOMER → đăng nhập Google.

**Architecture:** Implement `AccountService` (backend Spring Boot, stub hoàn toàn) với refresh token = chuỗi random, chỉ lưu SHA-256 hash, trả về qua httpOnly cookie; access token JWT RS256 trả trong body. Frontend giữ access token trong memory, tự refresh khi 401 rồi retry. Mọi response bọc trong `ApiResponse{success,data,message}`; lỗi theo RFC 7807 `ErrorResponse{status,code,message}`.

**Tech Stack:** Spring Boot 3 + jjwt 0.12 + Testcontainers (backend); React 19 + Vite + Vitest (frontend); docker-compose override cho e2e.

**Spec:** `docs/superpowers/specs/2026-12-15-auth-real-data-design.md`

## Global Constraints

- Cookie refresh: tên `refresh_token`, `HttpOnly; Secure; SameSite=Lax; Path=/api/v1/auth`, Max-Age = TTL giây
- TTL: access 15 phút; refresh 7 ngày, rememberMe → 30 ngày (property mới trong `application.yml`)
- JWT claim `auth` giữ nguyên (filter đọc "auth") — KHÔNG đổi thành "roles"
- ErrorCode có sẵn dùng đúng tên: `INVALID_CREDENTIALS`, `ACCOUNT_LOCKED`, `RESOURCE_ALREADY_EXISTS`, `INVALID_REQUEST` (không có USER_BANNED)
- Google: chỉ chấp nhận `email_verified=true`; không bao giờ cấp ADMIN; Client ID từ env `GOOGLE_OAUTH_CLIENT_ID` (backend) / `VITE_GOOGLE_CLIENT_ID` (frontend); thiếu env → backend 400, frontend ẩn nút
- Seed admin: ApplicationRunner, chỉ chạy khi có đủ `SEED_ADMIN_EMAIL` + `SEED_ADMIN_PASSWORD` và chưa có user ADMIN; BCrypt; không hardcode/log mật khẩu; không commit .env
- Frontend: plain CSS + token `--sf-`; UI tiếng Việt; **KHÔNG dùng Tailwind**
- Git: `git init` ở thư mục gốc **trước Task 1** (kiểm tra/bo sung `.gitignore` chặn `node_modules/`, `dist/`, `backend/target/`, `.env`, `*.local`); **commit sau mỗi task pass test** (mọi commit có dòng `Co-Authored-By: Claude Code <noreply@anthropic.com>`); commit đầu là snapshot trạng thái hiện tại
- Quy tắc AGENTS.md: TDD (test trước); làm từng phần nhỏ, xong một task dừng và báo; chỉ sửa frontend + những phần backend thiết kế đã duyệt

## Review Focus

1. **Reuse token cũ sau rotation** → kỳ vọng: 401 + toàn bộ chuỗi refresh của user bị revoke (task Test-Reuse ở Task 2)
2. **Thiếu `credentials:'include'` ở fetch** → cookie không gửi, rơi vào vòng refresh vô hạn — kỳ vọng: refresh chỉ thử đúng 1 lần rồi thất bại sạch sẽ (test Task 4)
3. **Access token hết hạn giữa phiên** → kỳ vọng: đúng 1 lần refresh rồi retry request gốc; refresh fail → session clear, không loop (test Task 4)
4. **Ô "Email/SĐT" chứa giá trị lạ** (có `@` và chữ, hoặc chuỗi ngắn không phải SĐT) → kỳ vọng: chặn phía client với thông báo tiếng Việt, không gọi API (test Task 5)
5. **Google ID token với `email_verified=false`** → kỳ vọng: 400, không tạo user (test Task 3)

---

### Task 1: Sửa nền móng backend + Đăng ký/Đăng nhập (TDD)

**Files:**
- Modify: `backend/src/main/java/com/shopflow/security/SecurityConfig.java`
- Modify: `backend/src/main/resources/application.yml` (xóa `server.servlet.context-path: /api`; thêm `app.jwt.refresh-ttl-days: 7`, `app.jwt.refresh-ttl-remember-me-days: 30`)
- Modify: `backend/src/main/java/com/shopflow/security/jwt/JwtTokenProvider.java`
- Create: `backend/src/main/java/com/shopflow/account/entity/RefreshToken.java`, `.../repository/RefreshTokenRepository.java`
- Create: `backend/src/test/java/com/shopflow/support/AbstractIntegrationTest.java` (Testcontainers MySQL8 singleton + `@SpringBootTest` + `@AutoConfigureMockMvc`)
- Create: `backend/src/test/java/com/shopflow/account/AuthFlowTest.java`
- Modify: `backend/src/main/java/com/shopflow/account/service/AccountService.java`, `.../controller/AuthController.java`, `.../dto/AuthDtos.java`

**Interfaces:**
- Consumes: `UserRepository`, `RoleRepository` (có sẵn), `PasswordEncoder` bean, `JwtTokenProvider`
- Produces:
  - `AuthDtos.LoginResponse { accessToken, expiresIn (Long giây), user (UserInfo{ id, email, phone, fullName, avatarUrl, roles: List<String> }) }` — **bỏ trường refreshToken**
  - `AuthDtos.RegisterResponse { userId, email, message }`
  - `AuthController` register/login như cũ; lỗi 401 `INVALID_CREDENTIALS`, 403 `ACCOUNT_LOCKED`, 409 `RESOURCE_ALREADY_EXISTS`
  - `RefreshToken` entity map bảng `refresh_token` (cột `tokenHash`, `expiresAt`, `revokedAt`, `replacedByTokenHash`)
  - Helper mới `CookieSupport.buildRefreshCookie(String token, long maxAgeSeconds) -> ResponseCookie` trong package `com.shopflow.security`
- Test base dùng chung cho Task 2, 3: `AbstractIntegrationTest` expose `MockMvc mvc`, `@LocalServerPort`, helper `postJson(String uri, String body)`.

- [ ] **Step 1: Viết test fail** — `AuthFlowTest`:
  - `register_ok_200`: POST `/api/v1/auth/register` `{email:"a@b.vn", password:"password123", fullName:"An"}` → 200, `data.userId != null`
  - `register_duplicate_email_409`: đăng ký lại cùng email → 409 code `RESOURCE_ALREADY_EXISTS`
  - `login_ok_sets_httponly_cookie`: seed user trực tiếp qua repository (BCrypt mật khẩu) → POST `/api/v1/auth/login` `{email, password}` → 200, body có `data.accessToken`, `data.user.roles` chứa "CUSTOMER", header `Set-Cookie` chứa `refresh_token=` và `HttpOnly`
  - `login_wrong_password_401`: → 401 code `INVALID_CREDENTIALS`
- [ ] **Step 2: Chạy** `mvn test -Dtest=AuthFlowTest` — Expected: FAIL (compile ok nhưng 500/NOT_IMPLEMENTED)
- [ ] **Step 3: Sửa nền móng** — SecurityConfig: toàn bộ matcher sang `/api/v1/...` (`/api/v1/auth/**` permitAll đặt TRƯỚC các rule admin/seller/customer); xóa context-path; `JwtTokenProvider` dùng `RSAPrivateKey`/`RSAPublicKey` parse từ PEM của `JwtProperties` (bỏ HMAC SecretKey, bỏ cast SecretKey)
- [ ] **Step 4: Implement** `register` (duplicate check cả email lẫn phone → 409; BCrypt; role CUSTOMER từ `RoleRepository.findByCode("CUSTOMER")`) và `login` (tìm theo email rồi phone; BCrypt match; `status==BANNED` → `ACCOUNT_LOCKED`; tạo access token 15' với claim `auth` = roles join phẩy; refresh = random 32 bytes base64url, lưu SHA-256 hex; `lastLoginAt` = now; trả cookie qua `ResponseCookie` trong header)
- [ ] **Step 5: Chạy lại** — Expected: 4 test PASS. Chạy `mvn test` — toàn bộ PASS

### Task 2: Refresh + rotation + reuse-detection + logout (TDD)

**Files:**
- Create: `backend/src/test/java/com/shopflow/account/RefreshFlowTest.java`
- Modify: `AccountService.java`, `AuthController.java`, `AuthDtos.java` (xóa `RefreshRequest`, `LogoutRequest` — refresh/logout đọc `@CookieValue("refresh_token")`; `RefreshResponse { accessToken, expiresIn, user }` — bỏ refreshToken)
- Create: `backend/src/main/java/com/shopflow/account/service/RefreshTokenService.java`

**Interfaces:**
- Produces:
  - `RefreshTokenService.issue(User user, boolean rememberMe) -> String` (raw token; đã lưu hash DB)
  - `RefreshTokenService.rotate(String rawToken) -> Pair<User, String>`; reuse/expired → ném `BusinessException(INVALID_CREDENTIALS)` + revoke toàn chuỗi
  - `RefreshTokenService.revoke(String rawToken)`; `revokeChain(User user)`
  - Endpoint: `POST /api/v1/auth/refresh` (cookie) → 200 body `{accessToken, expiresIn, user}` + Set-Cookie mới; `POST /api/v1/auth/logout` → 200 + Set-Cookie `Max-Age=0`

- [ ] **Step 1: Viết test fail** — `RefreshFlowTest`:
  - `refresh_rotates_token`: login → lấy cookie → POST refresh → 200, Set-Cookie mới **khác** token cũ
  - `refresh_reuse_old_token_401_revokes_chain`: refresh bằng token CŨ lần 2 → 401; refresh bằng token MỚI (cùng chuỗi) cũng 401 (cả chuỗi bị revoke)
  - `refresh_expired_401`: sửa `expiresAt` quá khứ trong DB → 401
  - `logout_then_refresh_401`: logout → refresh → 401; logout trả Set-Cookie chứa `Max-Age=0`
- [ ] **Step 2: Chạy** — Expected: FAIL
- [ ] **Step 3: Implement** rotation: token hợp lệ → `revokedAt=now`, `replacedByTokenHash=hash(mới)`, cấp đôi mới; token đã revoked → `revokeChain` (revoke mọi token active của user qua `replacedByTokenHash` walk) rồi 401
- [ ] **Step 4: Chạy lại** — PASS, `mvn test` toàn bộ PASS

### Task 3: Google OAuth + Seed ADMIN (TDD)

**Files:**
- Create: `backend/src/main/java/com/shopflow/security/oauth/GoogleTokenVerifier.java`, `.../GooglePayload.java` (record: `sub, email, emailVerified`), `.../OauthAccount.java` + repo
- Create: `backend/src/main/java/com/shopflow/system/AdminSeeder.java`
- Create: `backend/src/test/java/com/shopflow/account/GoogleAuthTest.java`, `backend/src/test/java/com/shopflow/system/AdminSeederTest.java`
- Modify: `AccountService` (method `googleLogin`), `AuthController`, `application.yml` (`app.oauth.google.client-id: ${GOOGLE_OAUTH_CLIENT_ID:}`)

**Interfaces:**
- Produces:
  - `GoogleTokenVerifier.verify(String idToken) -> GooglePayload` — RestClient GET `https://www.googleapis.com/oauth2/v3/certs`, chọn key theo `kid` header (Jwks parser của jjwt 0.12), cache `Map<kid, RSAPublicKey>`, kid lạ → fetch lại đúng 1 lần; verify issuer `https://accounts.google.com`, audience = client-id; thiếu client-id → `BusinessException(INVALID_REQUEST)` 400
  - `AccountService.googleLogin(provider, idToken)` — chỉ nhận `GOOGLE` + `emailVerified`; tìm `oauth2_account(GOOGLE, sub)` → user; không có → tìm user theo email để liên kết, không có → tạo user (password NULL, emailVerified=true, role CUSTOMER); trả `LoginResponse` + cookie như login
  - `AdminSeeder implements ApplicationRunner` — env qua `@Value`; skip khi thiếu env hoặc đã có ADMIN
- [ ] **Step 1: Viết test fail** — Google test KHÔNG gọi mạng: `GoogleTokenVerifierTest` sinh cặp RSA key trong test + mock RestClient trả JWKS JSON dựng từ key đó → `verify(idToken)`: token hợp lệ (đúng kid/iss/aud) → GooglePayload; **aud sai → 400; iss sai → 400; token hết hạn (exp quá khứ) → 400; kid lạ không có trong JWKS (fetch lại 1 lần vẫn thiếu) → 400**. Test endpoint qua MockMvc POST `/api/v1/auth/oauth2/google` `{provider:"GOOGLE", idToken:"x"}` → 400. Unit test `AccountService.googleLogin` với `GoogleTokenVerifier` mock (Mockito) trả `GooglePayload(emailVerified=false)` → `BusinessException` 400 **và không tạo user**. `AdminSeederTest`: `run()` với env set + DB rỗng → tạo user có role ADMIN, password BCrypt match; chạy lần 2 → không tạo thêm; thiếu env → không tạo gì (spy)
- [ ] **Step 2: Chạy** — FAIL
- [ ] **Step 3: Implement** như Interfaces trên
- [ ] **Step 4: Chạy** — PASS, `mvn test` toàn bộ PASS

### Task 4: Frontend — Vitest + client.ts memory token + refresh queue (TDD)

**Files:**
- Modify: `frontend/package.json` (+ devDep `vitest`, `jsdom`; script `"test": "vitest run"`)
- Create: `frontend/vitest.config.ts` (environment jsdom)
- Modify: `frontend/src/api/client.ts`
- Create: `frontend/src/api/client.test.ts`
- Modify: `frontend/.env.example` (+ `VITE_GOOGLE_CLIENT_ID=`)

**Interfaces:**
- Consumes: contract Task 1/2 (bọc `ApiResponse{data}`, lỗi RFC 7807, cookie tự động)
- Produces:
  - `class ApiError extends Error { status: number; code: string }` — message = thông báo tiếng Việt map từ `code` (`INVALID_CREDENTIALS`→"Email/SĐT hoặc mật khẩu không đúng", `ACCOUNT_LOCKED`→"Tài khoản đã bị khóa", `RESOURCE_ALREADY_EXISTS`→"Email hoặc số điện thoại đã được đăng ký", còn lại → message backend nếu có, mặc định "Có lỗi xảy ra, vui lòng thử lại"; HTTP/network → "Không thể kết nối máy chủ")
  - `setAccessToken(t: string|null)`, `getAccessToken()` — biến module-level (memory)
  - `api<T>(path, init?)`: gắn `credentials:'include'` + Bearer; khi 401 và path KHÔNG phải `/auth/login|register|refresh|logout|oauth2`: gọi `/auth/refresh` đúng 1 lần (promise dùng chung cho request đang chờ), thành công → setAccessToken + retry 1 lần; fail → `setAccessToken(null)` + `window.dispatchEvent(new Event('sf:session-expired'))` + throw ApiError
  - `login(email, password, rememberMe) -> LoginData`, `register(...)`, `logout()` (helper bọc POST; logout gọi rồi setAccessToken(null))
- [ ] **Step 1: Cài** `npm i -D vitest jsdom` + config; `npm test` chạy được (test placeholder pass)
- [ ] **Step 2: Viết test fail** `client.test.ts` (mock `global.fetch` bằng `vi.stubGlobal`):
  - `attaches_bearer_and_credentials`: có token → fetch nhận `Authorization: Bearer t` + `credentials:'include'`
  - `refreshes_once_and_retries`: request 1 → 401, refresh → 200 `{data:{accessToken:"new"}}`, retry → 200; **fetch gọi đúng 3 lần** (1 request + 1 refresh + 1 retry)
  - `does_not_loop_on_second_401`: cả retry lẫn refresh đều 401 → throw, fetch gọi đúng 3 lần (không retry lần 2)
  - `skips_refresh_for_auth_paths`: `/auth/login` 401 → throw ngay, fetch gọi đúng 1 lần
  - `maps_error_code_to_vietnamese`: 401 `INVALID_CREDENTIALS` → `err.message === "Email/SĐT hoặc mật khẩu không đúng"`
- [ ] **Step 3: Chạy** `npx vitest run` — FAIL
- [ ] **Step 4: Implement** `client.ts` như Interfaces
- [ ] **Step 5: Chạy** — PASS, `npm run build` pass

### Task 5: Frontend — AuthContext + LoginPage + RegisterPage + Google (TDD)

**Files:**
- Modify: `frontend/src/auth/AuthContext.tsx`
- Create: `frontend/src/auth/AuthContext.test.tsx`
- Modify: `frontend/src/pages/storefront/LoginPage.tsx`, `RegisterPage.tsx` (CSS giữ nguyên)
- Create: `frontend/src/auth/google.ts` (inject script GSI + render nút), `frontend/src/auth/google.test.ts`

**Interfaces:**
- Consumes: Task 4 (`login/register/logout/setAccessToken`, `ApiError`, event `sf:session-expired`), Task 1 contract (`LoginResponse.user.roles`)
- Produces:
  - `useAuth() -> { user: {id,fullName,avatarUrl}|null, role: Role|null, loginWithResponse(data: {accessToken, user}), logout() }` — role = map roles[] ưu tiên ADMIN > SELLER > CUSTOMER; bootstrap: mount → thử `/auth/refresh` im lặng (fail = khách, không lỗi hiện); lắng nghe `sf:session-expired` → clear
  - `initGoogleButton(container, onIdToken)` — trả về cleanup; render khi `import.meta.env.VITE_GOOGLE_CLIENT_ID` truthy; LoginPage dùng nó, callback POST `/auth/oauth2/google` rồi `loginWithResponse`
  - `splitEmailOrPhone(value) -> {email?}|{phone?}` — có `@` → email; `/^\d{9,11}$/` → phone; khác → null (chặn client "Vui lòng nhập email hợp lệ hoặc số điện thoại 9-11 số")
- [ ] **Step 1: Viết test fail** — `AuthContext.test.tsx`: map roles (["ADMIN","CUSTOMER"]→ADMIN; []→CUSTOMER fallback… thực tế backend luôn có ≥1); logout gọi API + clear; event `sf:session-expired` → clear. `google.test.ts`: không có client-id → không inject script; có → inject + `splitEmailOrPhone("a@b.vn")→{email}`, `("0912345678")→{phone}`, `("abc123")→null`
- [ ] **Step 2: Chạy** — FAIL
- [ ] **Step 3: Implement**; LoginPage: xóa nút dev admin, dùng `useAuth().loginWithResponse`, banner khi `?registered=1`, nút Google qua `initGoogleButton`; RegisterPage: `splitEmailOrPhone`, bỏ auto-login, thành công → `navigate('/login?registered=1')`
- [ ] **Step 4: Chạy** `npm test` + `npm run build` — PASS

### Task 6: docker-compose.test.yml + e2e thủ công

**Files:**
- Create: `docker-compose.test.yml` (root)
- Create: `docs/superpowers/plans/auth-e2e-checklist.md` (kịch bản test tay + lệnh curl)

**Interfaces:** Consumes backend build từ Task 1–3; Produces: môi trường test chạy lệnh dưới.

- [ ] **Step 1: Viết override** — 3 service đều **override `container_name` mới** (`shopflow-test-mysql/backend` — bắt buộc, `-p` không namespace container_name); mysql port `3307:3306`, env `MYSQL_DATABASE: shopflow_test`; backend port `8081:8080`, env `SPRING_DATASOURCE_URL: jdbc:mysql://mysql:3306/shopflow_test...`, JWT keys + `SEED_ADMIN_EMAIL/PASSWORD` từ biến môi trường phiên; frontend bỏ (không cần)
- [ ] **Step 2: Chạy** (thư mục root, env đã export trước):
  `docker compose -p shopflow-auth-test -f docker-compose.yml -f docker-compose.test.yml up -d --build`
  Expected: backend healthy tại `http://localhost:8081/api/v1/actuator/health`
- [ ] **Step 3: Chạy e2e theo checklist** bằng curl (đầy đủ trong `auth-e2e-checklist.md`): login admin seed → 200; `GET /api/v1/admin/shops` với token admin → 200, không token → 401, token customer → 403; login customer đăng ký mới → refresh rotation (cookie mới ≠ cũ) → reuse token cũ → 401 → logout → refresh → 401; Google không cấu hình → 400
  - **Kiểm tra cờ Set-Cookie** trong mọi response có cookie: bắt buộc chứa `HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/api/v1/auth`, `Max-Age` đúng TTL (7 ngày / 30 ngày rememberMe; logout `Max-Age=0`)
  - **Kiểm tra CORS credentials**: `curl -X OPTIONS http://localhost:8081/api/v1/auth/login -H "Origin: http://localhost:5173" -H "Access-Control-Request-Method: POST" -H "Access-Control-Request-Headers: authorization,content-type"` → response phải có `Access-Control-Allow-Credentials: true`, `Access-Control-Allow-Origin: http://localhost:5173` (origin cụ thể, KHÔNG được `*` khi allow-credentials), và method POST được phép
- [ ] **Step 4: Dọn dẹp** `docker compose -p shopflow-auth-test down -v` — xóa hết volume test
- [ ] **Step 5: Báo kết quả** + mật khẩu admin đã dùng trong phiên (không lưu vào file nào)
