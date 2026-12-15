package com.shopflow.common.exception;

import lombok.Getter;
import org.springframework.http.HttpStatus;

/**
 * Standardized error codes for the application.
 * Each error code maps to an HTTP status and a machine-readable code.
 */
@Getter
public enum ErrorCode {
    // Generic
    INTERNAL_SERVER_ERROR(HttpStatus.INTERNAL_SERVER_ERROR, "INTERNAL_SERVER_ERROR", "An unexpected error occurred"),
    NOT_IMPLEMENTED(HttpStatus.INTERNAL_SERVER_ERROR, "NOT_IMPLEMENTED", "Not implemented"),
    INVALID_REQUEST(HttpStatus.BAD_REQUEST, "INVALID_REQUEST", "Request validation failed"),
    RESOURCE_NOT_FOUND(HttpStatus.NOT_FOUND, "RESOURCE_NOT_FOUND", "Resource not found"),
    RESOURCE_ALREADY_EXISTS(HttpStatus.CONFLICT, "RESOURCE_ALREADY_EXISTS", "Resource already exists"),
    ACCESS_DENIED(HttpStatus.FORBIDDEN, "ACCESS_DENIED", "Access denied"),
    UNAUTHORIZED(HttpStatus.UNAUTHORIZED, "UNAUTHORIZED", "Authentication required"),
    TOKEN_EXPIRED(HttpStatus.UNAUTHORIZED, "TOKEN_EXPIRED", "Token has expired"),
    TOKEN_INVALID(HttpStatus.UNAUTHORIZED, "TOKEN_INVALID", "Token is invalid"),

    // Account (F01, F02, F21, F48)
    EMAIL_OR_PHONE_ALREADY_REGISTERED(HttpStatus.CONFLICT, "EMAIL_OR_PHONE_ALREADY_REGISTERED", "Email or phone already registered"),
    INVALID_CREDENTIALS(HttpStatus.UNAUTHORIZED, "INVALID_CREDENTIALS", "Invalid email/phone or password"),
    ACCOUNT_LOCKED(HttpStatus.FORBIDDEN, "ACCOUNT_LOCKED", "Account is locked"),
    ACCOUNT_NOT_VERIFIED(HttpStatus.FORBIDDEN, "ACCOUNT_NOT_VERIFIED", "Account not verified"),
    INVALID_CURRENT_PASSWORD(HttpStatus.BAD_REQUEST, "INVALID_CURRENT_PASSWORD", "Current password is incorrect"),
    PASSWORDS_DO_NOT_MATCH(HttpStatus.BAD_REQUEST, "PASSWORDS_DO_NOT_MATCH", "New passwords do not match"),

    // Shop (F05, F06, F07, F08, F51, F52)
    SHOP_NOT_FOUND(HttpStatus.NOT_FOUND, "SHOP_NOT_FOUND", "Shop not found"),
    SHOP_ALREADY_EXISTS(HttpStatus.CONFLICT, "SHOP_ALREADY_EXISTS", "User already has a shop"),
    SHOP_NAME_TAKEN(HttpStatus.CONFLICT, "SHOP_NAME_TAKEN", "Shop name is already taken"),
    SHOP_NOT_APPROVED(HttpStatus.FORBIDDEN, "SHOP_NOT_APPROVED", "Shop is not approved"),
    SHOP_BANNED(HttpStatus.FORBIDDEN, "SHOP_BANNED", "Shop is banned"),
    SHOP_PENDING_APPROVAL(HttpStatus.FORBIDDEN, "SHOP_PENDING_APPROVAL", "Shop is pending approval"),
    CANNOT_ACCESS_OTHER_SHOP(HttpStatus.FORBIDDEN, "CANNOT_ACCESS_OTHER_SHOP", "Cannot access another shop's data"),

    // Catalog (F09, F10, F11, F12, F18, F19, F20)
    CATEGORY_NOT_FOUND(HttpStatus.NOT_FOUND, "CATEGORY_NOT_FOUND", "Category not found"),
    CATEGORY_HAS_CHILDREN(HttpStatus.BAD_REQUEST, "CATEGORY_HAS_CHILDREN", "Category has subcategories"),
    CATEGORY_HAS_PRODUCTS(HttpStatus.BAD_REQUEST, "CATEGORY_HAS_PRODUCTS", "Category has products"),
    PRODUCT_NOT_FOUND(HttpStatus.NOT_FOUND, "PRODUCT_NOT_FOUND", "Product not found"),
    SKU_NOT_FOUND(HttpStatus.NOT_FOUND, "SKU_NOT_FOUND", "SKU not found"),
    SKU_ALREADY_EXISTS(HttpStatus.CONFLICT, "SKU_ALREADY_EXISTS", "SKU already exists in this shop"),
    PRODUCT_NOT_APPROVED(HttpStatus.FORBIDDEN, "PRODUCT_NOT_APPROVED", "Product is not approved"),
    INVALID_FILE_TYPE(HttpStatus.BAD_REQUEST, "INVALID_FILE_TYPE", "Invalid file type"),
    FILE_TOO_LARGE(HttpStatus.BAD_REQUEST, "FILE_TOO_LARGE", "File size exceeds limit"),

    // Inventory (F13, F14, F15, F16)
    INSUFFICIENT_STOCK(HttpStatus.CONFLICT, "INSUFFICIENT_STOCK", "Insufficient stock available"),
    STOCK_RECEIPT_ALREADY_CONFIRMED(HttpStatus.BAD_REQUEST, "STOCK_RECEIPT_ALREADY_CONFIRMED", "Stock receipt already confirmed"),
    CANNOT_ADJUST_BELOW_RESERVED(HttpStatus.BAD_REQUEST, "CANNOT_ADJUST_BELOW_RESERVED", "Cannot adjust stock below reserved quantity"),
    INVALID_STOCK_MOVEMENT(HttpStatus.BAD_REQUEST, "INVALID_STOCK_MOVEMENT", "Invalid stock movement"),

    // Cart (F22)
    CART_ITEM_NOT_FOUND(HttpStatus.NOT_FOUND, "CART_ITEM_NOT_FOUND", "Cart item not found"),
    CANNOT_ADD_UNAVAILABLE_PRODUCT(HttpStatus.BAD_REQUEST, "CANNOT_ADD_UNAVAILABLE_PRODUCT", "Cannot add unavailable product to cart"),
    QUANTITY_EXCEEDS_AVAILABLE(HttpStatus.BAD_REQUEST, "QUANTITY_EXCEEDS_AVAILABLE", "Quantity exceeds available stock"),

    // Order (F23, F24, F25, F26, F27, F28, F29, F30, F31, F32, F33, F36, F38)
    ORDER_NOT_FOUND(HttpStatus.NOT_FOUND, "ORDER_NOT_FOUND", "Order not found"),
    ORDER_INVALID_STATE_TRANSITION(HttpStatus.BAD_REQUEST, "ORDER_INVALID_STATE_TRANSITION", "Invalid order state transition"),
    ORDER_CANNOT_BE_CANCELLED(HttpStatus.BAD_REQUEST, "ORDER_CANNOT_BE_CANCELLED", "Order cannot be cancelled in current state"),
    ORDER_CANNOT_BE_RETURNED(HttpStatus.BAD_REQUEST, "ORDER_CANNOT_BE_RETURNED", "Order cannot be returned"),
    ONE_SHOP_OUT_OF_STOCK(HttpStatus.CONFLICT, "ONE_SHOP_OUT_OF_STOCK", "One or more shops have insufficient stock"),
    IDEMPOTENCY_KEY_CONFLICT(HttpStatus.CONFLICT, "IDEMPOTENCY_KEY_CONFLICT", "Idempotency key conflict - different request"),
    IDEMPOTENCY_KEY_EXPIRED(HttpStatus.CONFLICT, "IDEMPOTENCY_KEY_EXPIRED", "Idempotency key expired"),
    PAYMENT_METHOD_NOT_SUPPORTED(HttpStatus.BAD_REQUEST, "PAYMENT_METHOD_NOT_SUPPORTED", "Payment method not supported"),
    PAYMENT_VERIFICATION_FAILED(HttpStatus.BAD_REQUEST, "PAYMENT_VERIFICATION_FAILED", "Payment verification failed"),
    SHIPPING_CONFIG_NOT_FOUND(HttpStatus.NOT_FOUND, "SHIPPING_CONFIG_NOT_FOUND", "Shipping configuration not found"),

    // Promotion (F34, F35, F37, F58, F59)
    PROMOTION_NOT_FOUND(HttpStatus.NOT_FOUND, "PROMOTION_NOT_FOUND", "Promotion not found"),
    PROMOTION_EXPIRED(HttpStatus.BAD_REQUEST, "PROMOTION_EXPIRED", "Promotion has expired"),
    PROMOTION_USAGE_LIMIT_EXCEEDED(HttpStatus.BAD_REQUEST, "PROMOTION_USAGE_LIMIT_EXCEEDED", "Promotion usage limit exceeded"),
    PROMOTION_MIN_ORDER_NOT_MET(HttpStatus.BAD_REQUEST, "PROMOTION_MIN_ORDER_NOT_MET", "Minimum order amount not met"),
    PROMOTION_NOT_APPLICABLE(HttpStatus.BAD_REQUEST, "PROMOTION_NOT_APPLICABLE", "Promotion not applicable to this order"),
    VOUCHER_NOT_FOUND(HttpStatus.NOT_FOUND, "VOUCHER_NOT_FOUND", "Voucher not found"),
    VOUCHER_EXPIRED(HttpStatus.BAD_REQUEST, "VOUCHER_EXPIRED", "Voucher has expired"),
    VOUCHER_USAGE_LIMIT_EXCEEDED(HttpStatus.BAD_REQUEST, "VOUCHER_USAGE_LIMIT_EXCEEDED", "Voucher usage limit exceeded"),
    CANNOT_COMBINE_PROMOTIONS(HttpStatus.BAD_REQUEST, "CANNOT_COMBINE_PROMOTIONS", "Cannot combine these promotions"),

    // Commission (F38, F39, F40, F41, F42, F43, F60)
    COMMISSION_RATE_NOT_FOUND(HttpStatus.NOT_FOUND, "COMMISSION_RATE_NOT_FOUND", "Commission rate not found"),
    PAYOUT_NOT_FOUND(HttpStatus.NOT_FOUND, "PAYOUT_NOT_FOUND", "Payout not found"),
    PAYOUT_ALREADY_PROCESSED(HttpStatus.BAD_REQUEST, "PAYOUT_ALREADY_PROCESSED", "Payout already processed"),
    INSUFFICIENT_BALANCE_FOR_PAYOUT(HttpStatus.BAD_REQUEST, "INSUFFICIENT_BALANCE_FOR_PAYOUT", "Insufficient balance for payout"),

    // Admin (F44, F45, F46, F47)
    CANNOT_LOCK_SELF(HttpStatus.BAD_REQUEST, "CANNOT_LOCK_SELF", "Cannot lock your own account"),
    RATE_LIMIT_EXCEEDED(HttpStatus.TOO_MANY_REQUESTS, "RATE_LIMIT_EXCEEDED", "Rate limit exceeded"),

    // Review (F53, F54, F55)
    REVIEW_NOT_FOUND(HttpStatus.NOT_FOUND, "REVIEW_NOT_FOUND", "Review not found"),
    REVIEW_ALREADY_EXISTS(HttpStatus.CONFLICT, "REVIEW_ALREADY_EXISTS", "Already reviewed this product"),
    REVIEW_NOT_ELIGIBLE(HttpStatus.BAD_REQUEST, "REVIEW_NOT_ELIGIBLE", "Not eligible to review this product"),
    REVIEW_EDIT_WINDOW_EXPIRED(HttpStatus.BAD_REQUEST, "REVIEW_EDIT_WINDOW_EXPIRED", "Review edit window has expired"),

    // Chat (F56, F57)
    CONVERSATION_NOT_FOUND(HttpStatus.NOT_FOUND, "CONVERSATION_NOT_FOUND", "Conversation not found"),
    CANNOT_MESSAGE_BLOCKED_USER(HttpStatus.FORBIDDEN, "CANNOT_MESSAGE_BLOCKED_USER", "Cannot message blocked user"),
    CANNOT_MESSAGE_LOCKED_SHOP(HttpStatus.FORBIDDEN, "CANNOT_MESSAGE_LOCKED_SHOP", "Cannot message locked shop");

    private final HttpStatus httpStatus;
    private final String code;
    private final String defaultMessage;

    // Luu y: Lombok @AllArgsConstructor khong ho tro enum nen phai khai bao constructor tuong minh.
    ErrorCode(HttpStatus httpStatus, String code, String defaultMessage) {
        this.httpStatus = httpStatus;
        this.code = code;
        this.defaultMessage = defaultMessage;
    }
}