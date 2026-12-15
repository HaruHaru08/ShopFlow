package com.shopflow.order.repository;

import com.shopflow.order.entity.ShopOrder;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ShopOrderRepository extends JpaRepository<ShopOrder, Long> {

    // TODO F25/F27: don cua khach (loc theo user qua checkout_order), don cua shop (F04: chi lay theo shopId cua chu shop dang nhap)
    // TODO F30: tim don CHO_THANH_TOAN / CHO_XAC_NHAN qua han (expires_at < now) de job tu huy
    // TODO F45: admin tra cuu don toan san
}
