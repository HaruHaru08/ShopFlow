package com.shopflow.catalog.controller;

import org.springframework.web.bind.annotation.*;

@RestController
public class CatalogController {

    // ===== Storefront cong khai (khach vang lai) =====
    // TODO F18: GET /api/v1/products?page=&size= (danh sach san pham toan san, phan trang, cache ngan)
    // TODO F19: GET /api/v1/products?keyword=&categoryId=&minPrice=&maxPrice=&sort= (tim kiem, loc < 500ms)
    // TODO F20: GET /api/v1/products/{id} (chi tiet, bien the SKU, thong tin shop)
    // TODO F08:  GET /api/v1/shops/{id}/products (trang gian hang cong khai cua shop)

    // ===== Chu shop =====
    // TODO F10: CRUD /api/v1/shop/products + /api/v1/shop/products/{id}/skus (san pham va SKU, UC05)
    // TODO F11: POST /api/v1/shop/products/{id}/images (tai anh san pham)

    // ===== Admin =====
    // TODO F09: CRUD /api/v1/admin/categories (danh muc dung chung, cay cha-con, khong xoa khi dang co san pham)
    // TODO F12: PUT  /api/v1/admin/products/{id}/hide (xem module admin)
}
