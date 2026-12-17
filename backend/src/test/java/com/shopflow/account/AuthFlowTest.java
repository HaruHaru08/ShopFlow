package com.shopflow.account;

import com.shopflow.account.entity.Role;
import com.shopflow.account.entity.User;
import com.shopflow.account.repository.RoleRepository;
import com.shopflow.account.repository.UserRepository;
import com.shopflow.support.AbstractIntegrationTest;
import org.hamcrest.Matchers;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Set;

import static org.hamcrest.Matchers.allOf;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.not;
import static org.hamcrest.Matchers.emptyOrNullString;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Task 1 - Nghiệp vụ đăng ký / đăng nhập (F01, F02).
 */
class AuthFlowTest extends AbstractIntegrationTest {

    private static final String PASSWORD = "password123";

    @Autowired
    UserRepository userRepository;
    @Autowired
    RoleRepository roleRepository;
    @Autowired
    PasswordEncoder passwordEncoder;

    private void seedUser(String email) {
        Role customer = roleRepository.findByCode("CUSTOMER").orElseThrow();
        userRepository.save(User.builder()
                .email(email)
                .passwordHash(passwordEncoder.encode(PASSWORD))
                .fullName("Tester")
                .status(com.shopflow.account.entity.UserStatus.ACTIVE)
                .roles(Set.of(customer))
                .build());
    }

    @Test
    void register_ok_200() throws Exception {
        postJson("/api/v1/auth/register", """
                {"email":"register-ok@test.vn","password":"%s","fullName":"An"}""".formatted(PASSWORD))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.userId").isNotEmpty())
                .andExpect(jsonPath("$.data.email").value("register-ok@test.vn"));
    }

    @Test
    void register_duplicate_email_409() throws Exception {
        String body = """
                {"email":"register-dup@test.vn","password":"%s","fullName":"An"}""".formatted(PASSWORD);
        postJson("/api/v1/auth/register", body).andExpect(status().isOk());
        postJson("/api/v1/auth/register", body)
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("EMAIL_OR_PHONE_ALREADY_REGISTERED"));
    }

    @Test
    void register_phone_only_ok_and_login_with_phone() throws Exception {
        postJson("/api/v1/auth/register", """
                {"phone":"0987654321","password":"%s","fullName":"Chi Dien Thoai"}""".formatted(PASSWORD))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.userId").isNotEmpty())
                .andExpect(jsonPath("$.data.phone").value("0987654321"));

        postJson("/api/v1/auth/login", """
                {"email":"0987654321","password":"%s"}""".formatted(PASSWORD))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.user.phone").value("0987654321"))
                .andExpect(jsonPath("$.data.user.roles[0]").value("CUSTOMER"));
    }

    @Test
    void register_phone_duplicate_409() throws Exception {
        String body = """
                {"phone":"0987654322","password":"%s","fullName":"Trung So"}""".formatted(PASSWORD);
        postJson("/api/v1/auth/register", body).andExpect(status().isOk());
        postJson("/api/v1/auth/register", body)
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("EMAIL_OR_PHONE_ALREADY_REGISTERED"));
    }

    @Test
    void register_missing_both_email_and_phone_400() throws Exception {
        postJson("/api/v1/auth/register", """
                {"email":"","password":"%s","fullName":"Thieu Het"}""".formatted(PASSWORD))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_REQUEST"));
    }

    @Test
    void register_invalid_phone_400() throws Exception {
        postJson("/api/v1/auth/register", """
                {"phone":"abc123","password":"%s","fullName":"Sai So"}""".formatted(PASSWORD))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_REQUEST"));
    }

    @Test
    void register_invalid_email_400() throws Exception {
        postJson("/api/v1/auth/register", """
                {"email":"not-an-email","password":"%s","fullName":"Sai Email"}""".formatted(PASSWORD))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_REQUEST"));
    }

    @Test
    void login_ok_sets_httponly_cookie() throws Exception {
        seedUser("login-ok@test.vn");
        postJson("/api/v1/auth/login", """
                {"email":"login-ok@test.vn","password":"%s"}""".formatted(PASSWORD))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.accessToken").value(not(emptyOrNullString())))
                .andExpect(jsonPath("$.data.expiresIn").isNumber())
                .andExpect(jsonPath("$.data.user.email").value("login-ok@test.vn"))
                .andExpect(jsonPath("$.data.user.roles", hasSize(1)))
                .andExpect(jsonPath("$.data.user.roles[0]").value("CUSTOMER"))
                .andExpect(header().stringValues("Set-Cookie",
                        Matchers.hasItem(allOf(
                                containsString("refresh_token="),
                                containsString("HttpOnly")))));
    }

    @Test
    void access_token_is_parsed_and_identity_known_on_protected_endpoint() throws Exception {
        // Lỗi e2e: token đặt subject = email trong khi JwtTokenProvider.getAuthentication
        // parse subject thành user id (Long) → NumberFormatException → mọi request Bearer đều 401.
        // Sau fix: token được parse, danh tính CUSTOMER được nhận diện → 403 (thiếu quyền), KHÔNG 401.
        // Dùng 403 thay vì 200 vì không có endpoint customer nào đã implement (F21/F48 đều TODO)
        // và không được seed thêm ADMIN (AdminSeederTest giả định DB chưa có ADMIN).
        seedUser("protected@test.vn");
        String body = mvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders
                        .post("/api/v1/auth/login")
                        .contentType(org.springframework.http.MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"protected@test.vn","password":"%s"}""".formatted(PASSWORD)))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        String token = com.jayway.jsonpath.JsonPath.read(body, "$.data.accessToken");

        getJson("/api/v1/seller/shop", token)
                .andExpect(status().isForbidden());
    }

    @Test
    void login_wrong_password_401() throws Exception {
        seedUser("login-wrong@test.vn");
        postJson("/api/v1/auth/login", """
                {"email":"login-wrong@test.vn","password":"wrong-password"}""")
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("INVALID_CREDENTIALS"));
    }
}
