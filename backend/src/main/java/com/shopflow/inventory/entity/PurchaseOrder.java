package com.shopflow.inventory.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "purchase_order")
public class PurchaseOrder {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // TODO F13: phieu nhap kho (bang purchase_order_item chua cac dong SKU, so luong, gia nhap);
    // da CONFIRMED thi khong sua; moi bien dong ton ghi stock_movement (chi them)
    private Long shopId;
    private String supplierName;
    private String status; // DRAFT / CONFIRMED
    private Long createdBy;
    private Instant confirmedAt;
}
