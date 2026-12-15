package com.shopflow.account.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "role")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Role {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    @Column(name = "code", nullable = false, unique = true, length = 50)
    private String code; // CUSTOMER, SELLER, ADMIN

    @Column(name = "name", nullable = false, length = 100)
    private String name;

    @Column(name = "description", length = 500)
    private String description;

    // Bảng role chỉ có created_at (không có updated_at) — không kế thừa BaseEntity
    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    // TODO F03: Role-based access control (3 roles)
    // TODO F04: Cách ly dữ liệu theo shop (multi-tenant) - mọi truy vấn của chủ shop phải lọc theo shop_id của người đăng nhập
}
