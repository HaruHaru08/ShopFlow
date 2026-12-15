package com.shopflow.shop.entity;

import com.shopflow.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "shop_bank_account")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ShopBankAccount extends BaseEntity {

    @Column(name = "shop_id", nullable = false, unique = true)
    private Long shopId;

    @Column(name = "bank_name", nullable = false, length = 100)
    private String bankName;

    @Column(name = "account_number", nullable = false, length = 50)
    private String accountNumber;

    @Column(name = "account_holder_name", nullable = false, length = 255)
    private String accountHolderName;

    @Column(name = "branch", length = 255)
    private String branch;

    @Column(name = "qr_code_url", length = 500)
    private String qrCodeUrl;

    @Column(name = "verified", nullable = false)
    private Boolean verified = false;

    @Column(name = "verified_at")
    private java.time.LocalDateTime verifiedAt;

    // TODO F06: Bank account management for payout (F60 out of scope)
}