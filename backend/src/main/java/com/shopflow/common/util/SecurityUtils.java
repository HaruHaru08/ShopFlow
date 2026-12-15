package com.shopflow.common.util;

import com.shopflow.common.exception.BusinessException;
import com.shopflow.common.exception.ErrorCode;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

/**
 * Security utilities for extracting current user info from Spring Security context.
 */
public class SecurityUtils {

    private SecurityUtils() {}

    /**
     * Get current authentication from SecurityContext.
     */
    public static Authentication getAuthentication() {
        return SecurityContextHolder.getContext().getAuthentication();
    }

    /**
     * Check if current user is authenticated (not anonymous).
     */
    public static boolean isAuthenticated() {
        Authentication auth = getAuthentication();
        return auth != null
                && auth.isAuthenticated()
                && !(auth instanceof AnonymousAuthenticationToken);
    }

    /**
     * Get current user ID from authentication principal.
     * Assumes principal is UserDetails with ID in username or custom principal.
     */
    public static Long getCurrentUserId() {
        Authentication auth = getAuthentication();
        if (auth == null || !isAuthenticated()) {
            throw new BusinessException(ErrorCode.UNAUTHORIZED);
        }
        Object principal = auth.getPrincipal();
        if (principal instanceof UserDetails userDetails) {
            // Assuming username is the user ID (numeric string)
            try {
                return Long.parseLong(userDetails.getUsername());
            } catch (NumberFormatException e) {
                // Fallback: try to get from custom principal
                throw new BusinessException(ErrorCode.UNAUTHORIZED, "Invalid user principal");
            }
        }
        throw new BusinessException(ErrorCode.UNAUTHORIZED, "Invalid authentication principal");
    }

    /**
     * Get current user roles.
     */
    public static java.util.Collection<String> getCurrentUserRoles() {
        Authentication auth = getAuthentication();
        if (auth == null) {
            return java.util.Collections.emptyList();
        }
        return auth.getAuthorities().stream()
                .map(a -> a.getAuthority().replace("ROLE_", ""))
                .collect(java.util.stream.Collectors.toSet());
    }

    /**
     * Check if current user has a specific role.
     */
    public static boolean hasRole(String role) {
        return getCurrentUserRoles().contains(role);
    }

    /**
     * Check if current user is admin.
     */
    public static boolean isAdmin() {
        return hasRole("ADMIN");
    }

    /**
     * Check if current user is seller.
     */
    public static boolean isSeller() {
        return hasRole("SELLER");
    }

    /**
     * Check if current user is customer.
     */
    public static boolean isCustomer() {
        return hasRole("CUSTOMER");
    }

    /**
     * Get current user's shop ID (for sellers).
     * Assumes seller has exactly one shop.
     */
    public static Long getCurrentShopId() {
        // TODO F05: Implement when Shop entity is created
        // Should query ShopRepository.findByOwnerId(getCurrentUserId())
        throw new UnsupportedOperationException("TODO F05: Implement getCurrentShopId");
    }

    /**
     * Get current HTTP request (if in request scope).
     */
    public static HttpServletRequest getCurrentRequest() {
        ServletRequestAttributes attrs = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
        return attrs != null ? attrs.getRequest() : null;
    }

    /**
     * Get correlation ID from request header (X-Request-Id).
     */
    public static String getCorrelationId() {
        HttpServletRequest request = getCurrentRequest();
        if (request != null) {
            String correlationId = request.getHeader("X-Request-Id");
            if (correlationId != null && !correlationId.isBlank()) {
                return correlationId;
            }
        }
        return java.util.UUID.randomUUID().toString();
    }
}