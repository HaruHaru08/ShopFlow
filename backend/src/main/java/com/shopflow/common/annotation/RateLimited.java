package com.shopflow.common.annotation;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/**
 * Annotation to enable rate limiting on a controller method.
 * The rate limit configuration is looked up from rate_limit_buckets table.
 *
 * Usage:
 * @RateLimited(bucket = "auth-login", key = "#request.remoteAddr")
 * @PostMapping("/login") ...
 */
@Target({ElementType.METHOD, ElementType.TYPE})
@Retention(RetentionPolicy.RUNTIME)
public @interface RateLimited {
    /**
     * Rate limit bucket name (matches rate_limit_buckets.bucket_name)
     */
    String bucket();

    /**
     * SpEL expression for rate limit key.
     * Default: IP address
     * Examples:
     * - "#request.remoteAddr" (default)
     * - "#principal?.userId" (user-based)
     * - "#request.getHeader('X-API-Key')" (API key based)
     */
    String key() default "#request.remoteAddr";

    /**
     * Custom error message when rate limited
     */
    String message() default "Too many requests. Please try again later.";
}