package com.shopflow.order.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "shop_order")
public class ShopOrder {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // TODO F25: don con (bang checkout_order la don tong; order_item, order_status_history, payment, shipment la cac bang phu)
    // luu ban sao: shop_name, receiver_*, ship_address, gia, gia von, ty le hoa hong tai thoi diem dat
    private String code;
    private Long checkoutOrderId;
    private Long shopId;
    private String status; // vong doi don 7.1: CHO_XAC_NHAN / CHO_THANH_TOAN / DANG_DONG_GOI / DANG_GIAO / HOAN_THANH / DA_HUY / GIAO_THAT_BAI / DA_TRA_HANG
    private BigDecimal subtotal;
    private BigDecimal shippingFee;
    private BigDecimal total;
    private String paymentMethod; // COD / VIETQR / PAYOS
    private String paymentStatus;
    private String trackingCode;
    private Instant expiresAt;
}
