package com.shopflow.security.oauth;

/** Payload tối thiểu cần thiết từ Google ID token sau khi verify. */
public record GooglePayload(String sub, String email, boolean emailVerified) {
}
