package com.shopflow.common.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Idempotency key for duplicate request detection.
 * Used in checkout (F23) and payment webhooks (F32, F33).
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class IdempotencyKey {
    private String key;           // Client-provided key (header: Idempotency-Key)
    private String keyHash;       // SHA256(key) - stored in DB
    private String requestHash;   // SHA256(request body) - for collision detection
    private String responseBody;  // Cached response body
    private int statusCode;       // HTTP status code
    private String status;        // PROCESSING, COMPLETED, FAILED
    private long createdAt;       // Unix timestamp
    private long expiresAt;       // Unix timestamp (TTL)
}