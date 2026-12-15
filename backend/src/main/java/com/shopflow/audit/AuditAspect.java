package com.shopflow.audit;

import com.shopflow.common.annotation.Audited;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.reflect.MethodSignature;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import lombok.extern.slf4j.Slf4j;

/**
 * Aspect for automatic audit logging (F46).
 * Intercepts methods annotated with @Audited and logs:
 * - User ID, Role, Shop ID
 * - Timestamp
 * - Action, Entity, Entity ID
 * - Old/New values (if captureValues=true)
 * - Request body (if includeRequestBody=true)
 *
 * TODO F46: Implement when AuditLog entity and repository are created.
 */
@Aspect
@Component
@Order(100) // Run after transaction but before controller returns
@Slf4j
public class AuditAspect {

    // TODO F46: Inject AuditLogRepository
    // private final AuditLogRepository auditLogRepository;
    // private final SecurityUtils securityUtils;

    @Around("@annotation(audited)")
    public Object audit(ProceedingJoinPoint joinPoint, Audited audited) throws Throwable {
        long startTime = System.currentTimeMillis();
        String action = audited.action();
        String entity = audited.entity();

        Object result = null;
        Throwable throwable = null;

        try {
            result = joinPoint.proceed();
            return result;
        } catch (Throwable t) {
            throwable = t;
            throw t;
        } finally {
            long duration = System.currentTimeMillis() - startTime;
            logAudit(action, entity, joinPoint, result, throwable, duration, audited);
        }
    }

    private void logAudit(String action, String entity, ProceedingJoinPoint joinPoint,
                          Object result, Throwable error, long durationMs, Audited audited) {

        // Extract entity ID from SpEL expression
        String entityId = extractEntityId(joinPoint, result, audited.entityId());

        // Build audit log entry
        AuditLogEntry entry = AuditLogEntry.builder()
                .action(action)
                .entity(entity)
                .entityId(entityId)
                .success(error == null)
                .errorMessage(error != null ? error.getMessage() : null)
                .durationMs(durationMs)
                .timestamp(java.time.Instant.now())
                .build();

        // TODO F46: Populate user context
        // entry.setUserId(SecurityUtils.getCurrentUserId());
        // entry.setUserRoles(SecurityUtils.getCurrentUserRoles());
        // entry.setShopId(SecurityUtils.getCurrentShopId()); // if seller

        // TODO F46: Capture old/new values if audited.captureValues()
        // Requires access to entity before/after change

        // TODO F46: Include request body if audited.includeRequestBody()

        // Log for now (will persist to DB when implemented)
        log.info("AUDIT: {}", entry);

        // TODO F46: auditLogRepository.save(entry.toEntity());
    }

    private String extractEntityId(ProceedingJoinPoint joinPoint, Object result, String spelExpression) {
        if (spelExpression == null || spelExpression.isBlank()) {
            // Try to extract from method parameters (e.g., @PathVariable Long id)
            MethodSignature signature = (MethodSignature) joinPoint.getSignature();
            String[] paramNames = signature.getParameterNames();
            Object[] args = joinPoint.getArgs();

            for (int i = 0; i < paramNames.length; i++) {
                if ("id".equals(paramNames[i]) && args[i] != null) {
                    return args[i].toString();
                }
            }
            return "";
        }

        // TODO: Implement SpEL evaluation for complex expressions
        // For now, return placeholder
        return "spel:" + spelExpression;
    }

    @lombok.Builder
    @lombok.Data
    private static class AuditLogEntry {
        private String action;
        private String entity;
        private String entityId;
        private Long userId;
        private java.util.Set<String> userRoles;
        private Long shopId;
        private boolean success;
        private String errorMessage;
        private long durationMs;
        private java.time.Instant timestamp;
        private String oldValues;
        private String newValues;
        private String requestBody;
    }
}
