package com.shopflow.ratelimit;

import org.springframework.context.annotation.Configuration;

/**
 * Rate limit module configuration (F47).
 * The servlet filter itself lives in RateLimitFilter.java (one public class per file).
 *
 * TODO F47: add Redis-backed bucket storage (spring-boot-starter-data-redis)
 * and rate_limit_bucket table seeding when implemented.
 */
@Configuration
public class RateLimitConfig {
}
