package com.shopflow.order.controller;

import org.springframework.web.bind.annotation.*;

@RestController
public class OrderController {

    // ===== Khach =====
    // TODO F23+F24+F35+F59: POST /api/v1/checkout { addressId, paymentMethod, shopVoucherCodes{}, platformVoucherCode?, idempotencyKey } (UC09)
    // TODO F27: GET  /api/v1/orders, GET /api/v1/orders/{code}
    // TODO F28: POST /api/v1/orders/{code}/cancel (khach chi huy khi shop chua xac nhan - UC11)
    // TODO F37: POST /api/v1/orders/{code}/returns (yeu cau tra hang, UC12)
    // TODO F31: COD; TODO F32: sinh ma VietQR khi chon thanh toan chuyen khoan
    // TODO F33: webhook PayOS theo key cua tung shop (idempotent theo provider_ref)

    // ===== Chu shop =====
    // TODO F26: GET /api/v1/shop/orders?status=&page= ; POST /api/v1/shop/orders/{code}/confirm | /pack | /ship { trackingCode } | /complete | /fail | /reject (UC10)
    // TODO F25: state machine vong doi don (7.1), moi lan doi trang thai ghi order_status_history
    // TODO F29: phi ship theo shipping_config cua shop; TODO F36: giao that bai + hoan kho
    // TODO F38: doi soat COD cua shop

    // ===== He thong =====
    // TODO F30: job nen tu huy don qua han (scheduler module), khong xu ly hai lan
    // TODO F51: chan khach trong danh sach den cua shop khi checkout
}
