package com.shopflow.shop.controller;

import com.shopflow.shop.dto.ShopDtos;
import com.shopflow.shop.entity.ShopStatus;
import com.shopflow.shop.service.ShopService;
import com.shopflow.common.annotation.CurrentUser;
import com.shopflow.common.dto.ApiResponse;
import com.shopflow.common.dto.PageResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/admin/shops")
@RequiredArgsConstructor
public class AdminShopController {

    private final ShopService shopService;

    // TODO F08: GET /api/v1/admin/shops
    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<ShopDtos.AdminShopListItem>>> listShops(
            @RequestParam(required = false) ShopStatus status,
            @PageableDefault(size = 20) Pageable pageable) {
        Page<ShopDtos.AdminShopListItem> page = shopService.listShopsForAdmin(status, pageable);
        return ResponseEntity.ok(ApiResponse.success(PageResponse.of(page)));
    }

    // TODO F08: POST /api/v1/admin/shops/{id}/review
    @PostMapping("/{id}/review")
    public ResponseEntity<ApiResponse<Void>> reviewShop(
            @CurrentUser Long adminId,
            @PathVariable Long id,
            @Valid @RequestBody ShopDtos.AdminReviewRequest request) {
        shopService.reviewShop(adminId, id, request);
        return ResponseEntity.ok(ApiResponse.success(null));
    }
}