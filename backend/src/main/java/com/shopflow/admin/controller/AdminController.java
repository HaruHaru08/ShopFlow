package com.shopflow.admin.controller;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/admin")
public class AdminController {

    // TODO F06: POST /api/v1/admin/shops/{id}/approve | /reject | /lock (ghi audit log, nang role chu shop thanh SELLER)
    // TODO F12: PUT  /api/v1/admin/products/{id}/hide ( kem ly do, chi admin)
    // TODO F43: GET  /api/v1/admin/dashboard (shop, user, don, gia tri giao dich toan san)
    // TODO F44: GET  /api/v1/admin/users ; PUT /api/v1/admin/users/{id}/lock | /unlock
    // TODO F45: GET  /api/v1/admin/orders (tra cuu don toan san, phan trang)
}
