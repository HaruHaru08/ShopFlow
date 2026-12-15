package com.shopflow.account.controller;

import com.shopflow.account.dto.AddressDtos;
import com.shopflow.account.service.AccountService;
import com.shopflow.common.annotation.CurrentUser;
import com.shopflow.common.dto.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/me/addresses")
@RequiredArgsConstructor
public class AddressController {

    private final AccountService accountService;

    // TODO F21: GET /api/v1/me/addresses
    @GetMapping
    public ResponseEntity<ApiResponse<List<AddressDtos.AddressResponse>>> listAddresses(
            @CurrentUser Long userId) {
        return ResponseEntity.ok(ApiResponse.success(accountService.listAddresses(userId)));
    }

    // TODO F21: POST /api/v1/me/addresses
    @PostMapping
    public ResponseEntity<ApiResponse<AddressDtos.AddressResponse>> addAddress(
            @CurrentUser Long userId,
            @Valid @RequestBody AddressDtos.AddressRequest request) {
        return ResponseEntity.ok(ApiResponse.success(accountService.addAddress(userId, request)));
    }

    // TODO F21: PUT /api/v1/me/addresses/{id}
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<AddressDtos.AddressResponse>> updateAddress(
            @CurrentUser Long userId,
            @PathVariable Long id,
            @Valid @RequestBody AddressDtos.AddressRequest request) {
        return ResponseEntity.ok(ApiResponse.success(accountService.updateAddress(userId, id, request)));
    }

    // TODO F21: DELETE /api/v1/me/addresses/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteAddress(
            @CurrentUser Long userId,
            @PathVariable Long id) {
        accountService.deleteAddress(userId, id);
        return ResponseEntity.ok(ApiResponse.success(null));
    }

    // TODO F21: PUT /api/v1/me/addresses/{id}/default
    @PutMapping("/{id}/default")
    public ResponseEntity<ApiResponse<Void>> setDefault(
            @CurrentUser Long userId,
            @PathVariable Long id) {
        accountService.setDefaultAddress(userId, id);
        return ResponseEntity.ok(ApiResponse.success(null));
    }
}