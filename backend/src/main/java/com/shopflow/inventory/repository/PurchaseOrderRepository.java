package com.shopflow.inventory.repository;

import com.shopflow.inventory.entity.PurchaseOrder;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PurchaseOrderRepository extends JpaRepository<PurchaseOrder, Long> {

    // TODO F13: danh sach phieu nhap cua shop (loc theo trang thai), chi lay phieu thuoc shop dang nhap (F04)
    // TODO F14: tong hop so luong tu stock_movement de tra cuu ton theo SKU
}
