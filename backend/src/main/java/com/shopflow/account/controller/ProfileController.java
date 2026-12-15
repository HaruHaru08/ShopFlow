package com.shopflow.account.controller;

import com.shopflow.account.dto.AuthDtos;
import com.shopflow.account.dto.ProfileDtos;
import com.shopflow.account.service.AccountService;
import com.shopflow.common.annotation.CurrentUser;
import com.shopflow.common.dto.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/me")
@RequiredArgsConstructor
public class ProfileController {

    private final AccountService accountService;

    // TODO F48: GET /api/v1/me
    @GetMapping
    public ResponseEntity<ApiResponse<ProfileDtos.ProfileResponse>> getProfile(
            @CurrentUser Long userId) {
        return ResponseEntity.ok(ApiResponse.success(accountService.getProfile(userId)));
    }

    // TODO F48: PUT /api/v1/me
    @PutMapping
    public ResponseEntity<ApiResponse<ProfileDtos.ProfileResponse>> updateProfile(
            @CurrentUser Long userId,
            @Valid @RequestBody ProfileDtos.UpdateProfileRequest request) {
        return ResponseEntity.ok(ApiResponse.success(accountService.updateProfile(userId, request)));
    }

    // TODO F48: PUT /api/v1/me/password
    @PutMapping("/password")
    public ResponseEntity<ApiResponse<Void>> changePassword(
            @CurrentUser Long userId,
            @Valid @RequestBody AuthDtos.ChangePasswordRequest request) {
        accountService.changePassword(userId, request);
        return ResponseEntity.ok(ApiResponse.success(null));
    }
}