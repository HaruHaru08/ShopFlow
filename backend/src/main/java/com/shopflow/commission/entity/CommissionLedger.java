package com.shopflow.commission.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "commission_ledger")
public class CommissionLedger {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // TODO F39: ghi nhan phi san theo tung shop_order (rate luu co dinh tai thoi diem tao don, tru khoan san bu voucher san)
    // bang commission_rate: (category_id, rate, effective_from); category_id null = ty le mac dinh
    private Long shopOrderId;
    private Long shopId;
    private BigDecimal amount;
    private BigDecimal rate;
}
