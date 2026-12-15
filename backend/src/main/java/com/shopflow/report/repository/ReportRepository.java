package com.shopflow.report.repository;

import com.shopflow.order.entity.ShopOrder;
import org.springframework.data.jpa.repository.JpaRepository;

// Bao cao doc tu shop_order/order_item/stock_movement nen repository nay chi dung cho truy van tong hop.
public interface ReportRepository extends JpaRepository<ShopOrder, Long> {

    // TODO F40: dem don theo trang thai cua shop; tong doanh thu theo khoang ngay
    // TODO F41: tong nhap/xuat theo SKU tu stock_movement (type IN/OUT/ADJUST)
    // TODO F42: doanh thu va lai gop = sum(total) - sum(unit_cost * quantity) theo thang, chi shop dang nhap (F04)
}
