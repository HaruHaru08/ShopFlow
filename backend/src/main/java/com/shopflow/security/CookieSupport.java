package com.shopflow.security;

import org.springframework.http.ResponseCookie;

/**
 * Refresh token httpOnly cookie (F02).
 * Spec: Secure, SameSite=Lax, Path=/api/v1/auth — chỉ gửi kèm các endpoint auth.
 */
public final class CookieSupport {

    public static final String REFRESH_COOKIE = "refresh_token";
    public static final String REFRESH_COOKIE_PATH = "/api/v1/auth";

    private CookieSupport() {
    }

    public static ResponseCookie buildRefreshCookie(String value, long ttlDays) {
        return ResponseCookie.from(REFRESH_COOKIE, value)
                .httpOnly(true)
                .secure(true)
                .sameSite("Lax")
                .path(REFRESH_COOKIE_PATH)
                .maxAge(ttlDays * 24 * 3600)
                .build();
    }

    /** Xóa cookie (logout / refresh thất bại). */
    public static ResponseCookie clearRefreshCookie() {
        return ResponseCookie.from(REFRESH_COOKIE, "")
                .httpOnly(true)
                .secure(true)
                .sameSite("Lax")
                .path(REFRESH_COOKIE_PATH)
                .maxAge(0)
                .build();
    }
}
