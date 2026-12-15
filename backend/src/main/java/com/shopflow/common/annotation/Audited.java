package com.shopflow.common.annotation;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/**
 * Annotation to enable audit logging for a method.
 * Captures: user, role, shop, timestamp, action, entity, old/new values.
 * Used for F46 (audit log).
 *
 * Usage:
 * @Audited(action = "UPDATE_PRODUCT", entity = "Product")
 * @PutMapping("/products/{id}") ...
 */
@Target({ElementType.METHOD, ElementType.TYPE})
@Retention(RetentionPolicy.RUNTIME)
public @interface Audited {
    /**
     * Action name (e.g., CREATE_PRODUCT, UPDATE_SHOP, DELETE_ORDER, LOCK_USER)
     */
    String action();

    /**
     * Entity type being affected (e.g., Product, Shop, Order, User)
     */
    String entity();

    /**
     * SpEL expression to extract entity ID for audit log.
     * Examples:
     * - "#id" (path variable)
     * - "#request.body.id" (from request body)
     * - "#result.id" (from return value)
     */
    String entityId() default "";

    /**
     * Whether to capture old/new values (requires method to return entity or have access to it)
     */
    boolean captureValues() default true;

    /**
     * Include request body in audit log (for debugging)
     */
    boolean includeRequestBody() default false;
}