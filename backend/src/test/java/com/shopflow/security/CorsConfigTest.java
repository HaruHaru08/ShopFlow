package com.shopflow.security;

import com.shopflow.support.AbstractIntegrationTest;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpHeaders;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Task 6 — CORS không được echo origin lạ khi allowCredentials=true
 * (SecurityConfig trước đây set allowedOriginPatterns "*" + credentials → mọi trang đều gửi được request có cookie).
 */
class CorsConfigTest extends AbstractIntegrationTest {

    private static final String LOGIN = "/api/v1/auth/login";

    @Test
    void preflight_from_allowed_origin_gets_specific_allow_origin_and_credentials() throws Exception {
        mvc.perform(options(LOGIN)
                        .header(HttpHeaders.ORIGIN, "http://localhost:5173")
                        .header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "POST"))
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN, "http://localhost:5173"))
                .andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_CREDENTIALS, "true"));
    }

    @Test
    void preflight_from_unknown_origin_gets_no_allow_origin() throws Exception {
        mvc.perform(options(LOGIN)
                        .header(HttpHeaders.ORIGIN, "http://evil.example")
                        .header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "POST"))
                .andExpect(header().doesNotExist(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN));
    }
}
