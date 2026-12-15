package com.shopflow.catalog.entity;

import com.shopflow.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "product")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Product extends BaseEntity {

    @Column(name = "shop_id", nullable = false)
    private Long shopId;

    @Column(name = "category_id", nullable = false)
    private Long categoryId;

    @Column(name = "brand_id")
    private Long brandId;

    @Column(name = "name", nullable = false, length = 255)
    private String name;

    @Column(name = "slug", nullable = false, length = 255)
    private String slug;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private ProductStatus status = ProductStatus.DRAFT;

    @Column(name = "base_price", nullable = false)
    private Long basePrice = 0L; // VND integer

    @Column(name = "total_stock", nullable = false)
    private Integer totalStock = 0;

    @Column(name = "total_sold", nullable = false)
    private Long totalSold = 0L;

    @Column(name = "rating_avg", nullable = false, precision = 3, scale = 2)
    private java.math.BigDecimal ratingAvg = java.math.BigDecimal.ZERO;

    @Column(name = "review_count", nullable = false)
    private Long reviewCount = 0L;

    // TODO F10: Product (SPU) CRUD
    // TODO F12: Attributes management
}