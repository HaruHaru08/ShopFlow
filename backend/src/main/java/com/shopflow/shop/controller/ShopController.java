package com.shopflow.shop.controller;

import com.shopflow.shop.dto.ShopDtos;
import com.shopflow.shop.service.ShopService;
import com.shopflow.common.annotation.CurrentUser;
import com.shopflow.common.annotation.ShopId;
import com.shopflow.common.dto.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/seller/shop")
@RequiredArgsConstructor
public class ShopController {

    private final ShopService shopService;

    // TODO F05: POST /api/v1/seller/shop/register
    @PostMapping("/register")
    public ResponseEntity<ApiResponse<ShopDtos.RegisterResponse>> register(
            @CurrentUser Long userId,
            @Valid @RequestBody ShopDtos.RegisterRequest request) {
        return ResponseEntity.ok(ApiResponse.success(shopService.register(userId, request)));
    }

    // TODO F07: GET /api/v1/seller/shop
    @GetMapping
    public ResponseEntity<ApiResponse<ShopDtos.SellerShopResponse>> getMyShop(
            @CurrentUser Long userId) {
        return ResponseEntity.ok(ApiResponse.success(shopService.getMyShop(userId)));
    }

    // TODO F07: PUT /api/v1/seller/shop
    @PutMapping
    public ResponseEntity<ApiResponse<ShopDtos.SellerShopResponse>> updateShop(
            @CurrentUser Long userId,
            @Valid @RequestBody ShopDtos.UpdateRequest request) {
        return ResponseEntity.ok(ApiResponse.success(shopService.updateShop(userId, request)));
    }

    // TODO F07: PUT /api/v1/seller/shop/vacation
    @PutMapping("/vacation")
    public ResponseEntity<ApiResponse<Void>> toggleVacation(
            @CurrentUser Long userId,
            @RequestParam Boolean isVacation,
            @RequestParam(required = false) String message) {
        shopService.toggleVacation(userId, isVacation, message);
        return ResponseEntity.ok(ApiResponse.success(null));
    }

    // TODO F06: POST /api/v1/seller/shop/documents
    @PostMapping("/documents")
    public ResponseEntity<ApiResponse<ShopDtos.DocumentResponse>> uploadDocument(
            @CurrentUser Long userId,
            @Valid @RequestBody ShopDtos.DocumentUploadRequest request) {
        return ResponseEntity.ok(ApiResponse.success(shopService.uploadDocument(userId, request)));
    }

    // TODO F06: GET /api/v1/seller/shop/documents
    @GetMapping("/documents")
    public ResponseEntity<ApiResponse<java.util.List<ShopDtos.DocumentResponse>>> listDocuments(
            @CurrentUser Long userId) {
        return ResponseEntity.ok(ApiResponse.success(shopService.listDocuments(userId)));
    }

    // TODO F06: POST /api/v1/seller/shop/bank-account
    @PostMapping("/bank-account")
    public ResponseEntity<ApiResponse<ShopDtos.BankAccountResponse>> upsertBankAccount(
            @CurrentUser Long userId,
            @Valid @RequestBody ShopDtos.BankAccountRequest request) {
        return ResponseEntity.ok(ApiResponse.success(shopService.upsertBankAccount(userId, request)));
    }

    // TODO F06: GET /api/v1/seller/shop/bank-account
    @GetMapping("/bank-account")
    public ResponseEntity<ApiResponse<ShopDtos.BankAccountResponse>> getBankAccount(
            @CurrentUser Long userId) {
        return ResponseEntity.ok(ApiResponse.success(shopService.getBankAccount(userId)));
    }

    // TODO F18: GET /api/v1/shops/{slug} (public)
    @GetMapping("/public/{slug}")
    public ResponseEntity<ApiResponse<ShopDtos.PublicShopResponse>> getPublicShop(
            @PathVariable String slug) {
        return ResponseEntity.ok(ApiResponse.success(shopService.getPublicShop(slug)));
    }
}