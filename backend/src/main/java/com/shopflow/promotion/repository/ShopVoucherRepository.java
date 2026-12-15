package com.shopflow.promotion.repository;

import com.shopflow.promotion.entity.ShopVoucher;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ShopVoucherRepository extends JpaRepository<ShopVoucher, Long> {

    // TODO F34: voucher cua shop (loc theo shopId - F04); TODO F58: voucher san (shopId null)
    // TODO F35/F59: kiem tra hieu luc, con luot, dung toi thieu; tru luot nguyen tu khi checkout, hoan khi huy don
}
