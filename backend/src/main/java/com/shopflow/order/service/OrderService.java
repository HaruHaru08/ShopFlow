package com.shopflow.order.service;

import org.springframework.stereotype.Service;

@Service
public class OrderService {

    // TODO F23: checkout tach don theo shop, 1 transaction/ shop_order
    // TODO F24: giu hang nguyen tu: UPDATE ... SET reserved = reserved + q WHERE sku_id=? AND on_hand - reserved >= q
    // TODO F28+F30: huy don, nha hang (reserved giam), hoan luot voucher, ghi lich su (UC11)
    // TODO F26: xu ly don cua shop, kiem tra F04 cach ly du lieu (shop A khong xem/sua don shop B)
    // TODO F36/F37: giao that bai / tra hang thi hoan kho bang movement nhap, gia von goc
    // TODO F31/F32/F33: COD / VietQR / PayOS webhook
}
