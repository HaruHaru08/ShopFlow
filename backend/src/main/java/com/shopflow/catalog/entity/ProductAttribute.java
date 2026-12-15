package com.shopflow.catalog.entity;

import com.shopflow.common.entity.BaseEntity;
import com.vladmihalcea.hibernate.type.json.JsonBinaryType;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.Type;

@Entity
@Table(name = "product_attribute")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductAttribute extends BaseEntity {

    @Column(name = "product_id", nullable = false)
    private Long productId;

    @Column(name = "name", nullable = false, length = 100)
    private String name; // Màu, Size, Dung lượng

    @Type(JsonBinaryType.class)
    @Column(name = "values", nullable = false, columnDefinition = "json")
    private String values; // JSON array: ["Đỏ", "Xanh"] or ["S", "M", "L"]

    @Column(name = "display_order", nullable = false)
    private Integer displayOrder = 0;

    // TODO F12: Product attribute management for SKU generation
}