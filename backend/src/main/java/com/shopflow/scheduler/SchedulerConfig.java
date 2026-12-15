package com.shopflow.scheduler;

import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;

import java.time.Instant;

/**
 * Scheduler configuration for background jobs.
 *
 * Jobs:
 * - F30: Auto-cancel expired orders (runs every 5 minutes)
 * - Cleanup expired idempotency keys (runs daily)
 * - Cleanup expired rate limit buckets (runs hourly)
 *
 * TODO: Implement when OrderService and repositories are created.
 */
@Configuration
@EnableScheduling
@Slf4j
public class SchedulerConfig {

    // TODO F30: Inject OrderService
    // private final OrderService orderService;

    // TODO: Inject IdempotencyKeyRepository
    // private final IdempotencyKeyRepository idempotencyKeyRepository;

    /**
     * Auto-cancel expired pending/confirmed orders (F30).
     * Runs every 5 minutes.
     * Finds orders where created_at + timeout < now and status in (PENDING, CONFIRMED).
     * Cancels them and releases held stock.
     */
    @Scheduled(fixedDelayString = "${scheduler.auto-cancel.interval-ms:300000}") // 5 minutes
    public void autoCancelExpiredOrders() {
        log.info("Starting auto-cancel expired orders job at {}", Instant.now());

        // TODO F30: Implement when OrderService exists
        /*
        int cancelledCount = orderService.autoCancelExpiredOrders();
        log.info("Auto-cancelled {} expired orders", cancelledCount);
        */

        log.warn("TODO F30: Implement autoCancelExpiredOrders - OrderService not ready");
    }

    /**
     * Cleanup expired idempotency keys.
     * Runs daily at 2 AM.
     */
    @Scheduled(cron = "0 0 2 * * *")
    public void cleanupExpiredIdempotencyKeys() {
        log.info("Cleaning up expired idempotency keys at {}", Instant.now());

        // TODO: Implement when IdempotencyKeyRepository exists
        /*
        int deleted = idempotencyKeyRepository.deleteExpired();
        log.info("Deleted {} expired idempotency keys", deleted);
        */

        log.warn("TODO: Implement cleanupExpiredIdempotencyKeys");
    }

    /**
     * Cleanup expired rate limit entries (if using Redis with TTL, not needed).
     * Runs hourly.
     */
    @Scheduled(fixedRate = 3600000) // 1 hour
    public void cleanupRateLimitBuckets() {
        log.info("Cleaning up rate limit buckets at {}", Instant.now());
        // Redis handles TTL automatically
        // If using DB, implement cleanup here
    }
}