package com.shopflow.account;

import com.shopflow.account.entity.Role;
import com.shopflow.account.entity.User;
import com.shopflow.account.entity.UserStatus;
import com.shopflow.account.repository.RefreshTokenRepository;
import com.shopflow.account.repository.RoleRepository;
import com.shopflow.account.repository.UserRepository;
import com.shopflow.support.AbstractIntegrationTest;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.ResultActions;

import java.time.LocalDateTime;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Task 2 - Refresh token rotation + reuse-detection + logout (F02).
 */
class RefreshFlowTest extends AbstractIntegrationTest {

    private static final String PASSWORD = "password123";

    @Autowired
    UserRepository userRepository;
    @Autowired
    RoleRepository roleRepository;
    @Autowired
    RefreshTokenRepository refreshTokenRepository;
    @Autowired
    PasswordEncoder passwordEncoder;

    private String loginAndGetRefreshCookie(String email) throws Exception {
        seedUser(email);
        MvcResult result = postJson("/api/v1/auth/login", """
                {"email":"%s","password":"%s"}""".formatted(email, PASSWORD))
                .andExpect(status().isOk())
                .andReturn();
        Cookie cookie = result.getResponse().getCookie("refresh_token");
        assertThat(cookie).as("login phải set refresh_token cookie").isNotNull();
        return cookie.getValue();
    }

    private ResultActions refreshWith(String rawToken) throws Exception {
        return mvc.perform(post("/api/v1/auth/refresh")
                .cookie(new Cookie("refresh_token", rawToken)));
    }

    @Test
    void refresh_rotates_token() throws Exception {
        String oldToken = loginAndGetRefreshCookie("rotate@test.vn");
        refreshWith(oldToken)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.accessToken").isNotEmpty())
                .andExpect(jsonPath("$.data.expiresIn").isNumber())
                .andExpect(jsonPath("$.data.user.email").value("rotate@test.vn"))
                .andExpect(header().exists("Set-Cookie"))
                .andExpect(result -> {
                    Cookie newCookie = result.getResponse().getCookie("refresh_token");
                    assertThat(newCookie).as("refresh phải cấp cookie mới").isNotNull();
                    assertThat(newCookie.getValue())
                            .as("token mới phải khác token cũ (rotation)")
                            .isNotEqualTo(oldToken);
                });
    }

    @Test
    void refresh_reuse_within_grace_window_keeps_new_token_alive() throws Exception {
        String oldToken = loginAndGetRefreshCookie("grace@test.vn");
        MvcResult first = refreshWith(oldToken)
                .andExpect(status().isOk())
                .andReturn();
        String newToken = first.getResponse().getCookie("refresh_token").getValue();

        // Hai tab refresh đồng thời: tab sau dùng token cũ ngay sau rotation -> 401
        // nhưng KHÔNG revoke chuỗi (đây là race hợp lệ, không phải đánh cắp)
        refreshWith(oldToken).andExpect(status().isUnauthorized());

        // Token mới của tab đã rotate vẫn còn sống
        refreshWith(newToken).andExpect(status().isOk());
    }

    @Test
    void refresh_reuse_after_grace_window_revokes_chain() throws Exception {
        String oldToken = loginAndGetRefreshCookie("grace-expired@test.vn");
        MvcResult first = refreshWith(oldToken)
                .andExpect(status().isOk())
                .andReturn();
        String newToken = first.getResponse().getCookie("refresh_token").getValue();

        // Đưa revoked_at của token cũ về quá khứ (hơn grace window 30s)
        refreshTokenRepository.findAll().forEach(rt -> {
            if (rt.getTokenHash().equals(com.shopflow.account.service.AccountService.sha256Hex(oldToken))) {
                rt.setRevokedAt(LocalDateTime.now().minusSeconds(120));
                refreshTokenRepository.save(rt);
            }
        });

        // Dùng lại token cũ ngoài grace window -> 401 + revoke cả chuỗi (dấu hiệu đánh cắp)
        refreshWith(oldToken).andExpect(status().isUnauthorized());
        refreshWith(newToken).andExpect(status().isUnauthorized());
    }

    @Test
    void refresh_rejected_when_user_banned_401() throws Exception {
        String token = loginAndGetRefreshCookie("banned-refresh@test.vn");
        // Admin ban user SAU khi token đã cấp
        userRepository.findAll().forEach(u -> {
            if ("banned-refresh@test.vn".equals(u.getEmail())) {
                u.setStatus(UserStatus.BANNED);
                userRepository.save(u);
            }
        });
        // Refresh phải từ chối (403 = ErrorCode.ACCOUNT_LOCKED): người bị ban không được cấp token mới
        refreshWith(token).andExpect(status().isForbidden());
    }

    @Test
    void refresh_expired_401() throws Exception {
        String token = loginAndGetRefreshCookie("expired@test.vn");
        // Sửa expires_at về quá khứ trong DB
        refreshTokenRepository.findAll().forEach(rt -> {
            if (rt.getTokenHash().equals(com.shopflow.account.service.AccountService.sha256Hex(token))) {
                rt.setExpiresAt(LocalDateTime.now().minusMinutes(1));
                refreshTokenRepository.save(rt);
            }
        });
        refreshWith(token).andExpect(status().isUnauthorized());
    }

    @Test
    void logout_then_refresh_401() throws Exception {
        String token = loginAndGetRefreshCookie("logout@test.vn");
        mvc.perform(post("/api/v1/auth/logout")
                        .cookie(new Cookie("refresh_token", token)))
                .andExpect(status().isOk())
                .andExpect(header().stringValues("Set-Cookie",
                        org.hamcrest.Matchers.hasItem(
                                org.hamcrest.Matchers.containsString("Max-Age=0"))));
        // Token đã revoke -> refresh phải 401
        refreshWith(token).andExpect(status().isUnauthorized());
    }

    private void seedUser(String email) {
        Role customer = roleRepository.findByCode("CUSTOMER").orElseThrow();
        userRepository.save(User.builder()
                .email(email)
                .passwordHash(passwordEncoder.encode(PASSWORD))
                .fullName("Tester")
                .roles(Set.of(customer))
                .build());
    }
}
