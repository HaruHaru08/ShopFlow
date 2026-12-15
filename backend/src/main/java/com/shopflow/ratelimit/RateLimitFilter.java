package com.shopflow.ratelimit;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

/**
 * Rate limiting filter (F47).
 * Uses Redis for distributed rate limiting (or in-memory for single instance).
 * Configuration stored in rate_limit_buckets table.
 *
 * Headers added to response:
 * - X-RateLimit-Limit: maximum requests allowed
 * - X-RateLimit-Remaining: requests remaining in current window
 * - X-RateLimit-Reset: Unix timestamp when limit resets
 * - Retry-After: seconds until next request allowed (when limited)
 *
 * TODO F47: Implement when RateLimitBucket entity and repository are created.
 * TODO F47: re-add spring-boot-starter-data-redis and use RedisTemplate for distributed buckets.
 */
@Component
@Order(50) // Run early, before authentication
@RequiredArgsConstructor
@Slf4j
public class RateLimitFilter extends OncePerRequestFilter {

    // TODO F47: Inject RateLimitBucketRepository
    // private final RateLimitBucketRepository bucketRepository;
    // private final RedisTemplate<String, String> redisTemplate;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {

        String path = request.getRequestURI();

        // Skip rate limiting for health checks and static resources
        if (path.startsWith("/actuator/health") || path.startsWith("/actuator/info")) {
            filterChain.doFilter(request, response);
            return;
        }

        // Determine bucket and key
        String bucket = resolveBucket(path);
        if (bucket == null) {
            filterChain.doFilter(request, response);
            return;
        }

        String key = resolveKey(request, bucket);

        // TODO F47: Implement rate limiting logic
        /*
        RateLimitBucket config = bucketRepository.findByBucketName(bucket)
                .orElseGet(() -> createDefaultBucket(bucket));

        String redisKey = "ratelimit:" + bucket + ":" + key;
        long current = redisTemplate.opsForValue().increment(redisKey);

        if (current == 1) {
            redisTemplate.expire(redisKey, config.getWindowSeconds(), TimeUnit.SECONDS);
        }

        long remaining = Math.max(0, config.getMaxRequests() - current);
        long resetTime = System.currentTimeMillis() / 1000 + config.getWindowSeconds();

        response.addHeader("X-RateLimit-Limit", String.valueOf(config.getMaxRequests()));
        response.addHeader("X-RateLimit-Remaining", String.valueOf(remaining));
        response.addHeader("X-RateLimit-Reset", String.valueOf(resetTime));

        if (current > config.getMaxRequests()) {
            response.setStatus(429);
            response.addHeader("Retry-After", String.valueOf(config.getWindowSeconds()));
            response.setContentType("application/json");
            response.getWriter().write(\"\"\"
                    {"success":false,"code":"RATE_LIMIT_EXCEEDED","message":"Too many requests. Please try again later.","timestamp":"%s"}
                    \"\"\".formatted(java.time.Instant.now()));
            return;
        }
        */

        // Placeholder for scaffold
        response.addHeader("X-RateLimit-Limit", "100");
        response.addHeader("X-RateLimit-Remaining", "99");
        response.addHeader("X-RateLimit-Reset", String.valueOf(System.currentTimeMillis() / 1000 + 60));

        filterChain.doFilter(request, response);
    }

    private String resolveBucket(String path) {
        if (path.startsWith("/api/auth/login") || path.startsWith("/api/auth/register")) {
            return "auth";
        }
        if (path.startsWith("/api/public/")) {
            return "public-api";
        }
        if (path.startsWith("/api/")) {
            return "api";
        }
        return null;
    }

    private String resolveKey(HttpServletRequest request, String bucket) {
        // Default: IP-based
        String ip = request.getHeader("X-Forwarded-For");
        if (ip == null || ip.isBlank()) {
            ip = request.getRemoteAddr();
        }
        return ip.split(",")[0].trim();
    }
}
