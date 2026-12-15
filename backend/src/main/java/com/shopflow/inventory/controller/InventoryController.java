package com.shopflow.inventory.controller;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/shop/inventory")
public class InventoryController {

    // TODO F13: POST /api/v1/shop/inventory/receipts (tao phieu nhap, UC06), POST .../receipts/{id}/confirm
    // TODO F61: Trích xuất phiếu nhập từ ảnh bằng AI - CỐ Ý BỎ khỏi v1 theo SRS §9.1
    // TODO F14: GET  /api/v1/shop/inventory/stock?skuId= (so cai kho, ton kha dung = on_hand - reserved)
    // TODO F15: gia von binh quan gia quyen khi xac nhan phieu nhap (quy tac 7.2)
    // TODO F16: POST /api/v1/shop/inventory/stocktake (kiem ke, dieu chinh, ghi movement)
    // TODO F17: GET  /api/v1/shop/inventory/low-stock (canh bao ton toi thieu)
    // TODO F52: POST /api/v1/shop/inventory/import-excel (nhap san pham va ton dau ky tu Excel)
}
