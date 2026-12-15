package com.shopflow.review.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "review")
public class Review {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // TODO F53: order_item_id duy nhat (mot dong hang danh gia mot lan); bang review_images chua anh
    private Long orderItemId;
    private Long userId;
    private Long productId;
    private Long shopId;
    private int rating; // 1-5
    private String comment;
    private String status; // VISIBLE / HIDDEN (Admin an - F55)
    private String hiddenReason;
    private String shopReply; // F55
    private Instant createdAt = Instant.now();
}
