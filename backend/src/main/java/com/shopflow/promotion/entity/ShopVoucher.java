package com.shopflow.promotion.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "shop_voucher")
public class ShopVoucher {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // TODO F34: ma giam gia cua shop; bang platform_voucher la voucher san (F58), voucher_usage ghi luot dung (F35/F59)
    private Long shopId; // null neu la voucher san
    private String code;
    private String discountType; // PERCENT / FIXED
    private BigDecimal value;
    private BigDecimal minOrder;
    private BigDecimal maxDiscount;
    private Instant startAt;
    private Instant endAt;
    private Integer usageLimit;
    private Integer perUserLimit;
    private Integer usedCount = 0;
    private boolean isActive = true;
}
