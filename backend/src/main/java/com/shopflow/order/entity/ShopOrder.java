package com.shopflow.order.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "shop_order")
public class ShopOrder {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "checkout_order_id", nullable = false)
    private Long checkoutOrderId;

    @Column(name = "shop_id", nullable = false)
    private Long shopId;

    @Column(name = "order_code", nullable = false, length = 50)
    private String orderCode;

    @Column(name = "status", nullable = false, length = 20)
    private String status = "PENDING";

    @Column(name = "subtotal", nullable = false)
    private Long subtotal = 0L;

    @Column(name = "shipping_fee", nullable = false)
    private Long shippingFee = 0L;

    @Column(name = "shop_voucher_discount", nullable = false)
    private Long shopVoucherDiscount = 0L;

    @Column(name = "platform_voucher_prorated", nullable = false)
    private Long platformVoucherProrated = 0L;

    @Column(name = "commission_rate", nullable = false, precision = 5, scale = 2)
    private BigDecimal commissionRate;

    @Column(name = "commission_amount", nullable = false)
    private Long commissionAmount = 0L;

    @Column(name = "seller_amount", nullable = false)
    private Long sellerAmount = 0L;

    @Column(name = "shipping_address", nullable = false, columnDefinition = "JSON")
    private String shippingAddress;

    @Column(name = "seller_note", length = 500)
    private String sellerNote;

    @Column(name = "confirmed_at")
    private Instant confirmedAt;

    @Column(name = "packed_at")
    private Instant packedAt;

    @Column(name = "shipped_at")
    private Instant shippedAt;

    @Column(name = "delivered_at")
    private Instant deliveredAt;

    @Column(name = "cancelled_at")
    private Instant cancelledAt;

    @Column(name = "cancel_reason", length = 500)
    private String cancelReason;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();
}
