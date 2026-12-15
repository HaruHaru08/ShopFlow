package com.shopflow.account.entity;

import com.shopflow.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "role")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Role extends BaseEntity {

    @Column(name = "code", nullable = false, unique = true, length = 50)
    private String code; // CUSTOMER, SELLER, ADMIN

    @Column(name = "name", nullable = false, length = 100)
    private String name;

    @Column(name = "description", length = 500)
    private String description;

    // TODO F03: Role-based access control (3 roles)
    // TODO F04: Cách ly dữ liệu theo shop (multi-tenant) - mọi truy vấn của chủ shop phải lọc theo shop_id của người đăng nhập
}