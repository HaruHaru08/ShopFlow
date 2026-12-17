package com.shopflow.review.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "review")
public class Review {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "shop_order_id", nullable = false)
    private Long shopOrderId;

    @Column(name = "order_item_id", nullable = false)
    private Long orderItemId;

    @Column(name = "customer_id", nullable = false)
    private Long customerId;

    @Column(name = "shop_id", nullable = false)
    private Long shopId;

    @Column(name = "sku_id", nullable = false)
    private Long skuId;

    @Column(name = "rating", nullable = false, columnDefinition = "TINYINT")
    private int rating; // 1-5

    @Column(name = "content", columnDefinition = "TEXT")
    private String content;

    @Column(name = "images", columnDefinition = "JSON")
    private String images; // JSON array of image URLs

    @Column(name = "is_anonymous", nullable = false)
    private boolean isAnonymous = false;

    @Column(name = "seller_reply", columnDefinition = "TEXT")
    private String sellerReply;

    @Column(name = "replied_at")
    private Instant repliedAt;

    @Column(name = "status", nullable = false, length = 20)
    private String status = "PUBLISHED"; // PUBLISHED, HIDDEN, DELETED

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();
}
