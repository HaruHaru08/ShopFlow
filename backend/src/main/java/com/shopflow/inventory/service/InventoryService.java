package com.shopflow.inventory.service;

import org.springframework.stereotype.Service;

@Service
public class InventoryService {

    // TODO F13: xac nhan phieu nhap trong 1 transaction: tinh gia von moi, tang on_hand, ghi stock_movement (UC06)
    // TODO F14: so cai kho chi doc tu stock_movement, khong sua/xoa
    // TODO F16: kiem ke dieu chinh khong lam on_hand < reserved (quy tac 7.2)
    // TODO F17: canh bao khi ton kha dung <= min_stock
    // TODO F52: import Excel (validate SKU thuoc shop truoc khi nhap)
}
