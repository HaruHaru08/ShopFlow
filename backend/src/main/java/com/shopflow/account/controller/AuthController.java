package com.shopflow.account.controller;

import com.shopflow.account.dto.AuthDtos;
import com.shopflow.account.service.AccountService;
import com.shopflow.common.annotation.CurrentUser;
import com.shopflow.common.dto.ApiResponse;
import com.shopflow.security.CookieSupport;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AccountService accountService;

    // F01: POST /api/v1/auth/register
    @PostMapping("/register")
    public ResponseEntity<ApiResponse<AuthDtos.RegisterResponse>> register(
            @Valid @RequestBody AuthDtos.RegisterRequest request) {
        return ResponseEntity.ok(ApiResponse.success(accountService.register(request)));
    }

    // F02: POST /api/v1/auth/login — refresh token đi vào httpOnly cookie, KHÔNG trả trong body
    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthDtos.LoginResponse>> login(
            @Valid @RequestBody AuthDtos.LoginRequest request) {
        AuthDtos.LoginResponse response = accountService.login(request);
        long ttlDays = Boolean.TRUE.equals(request.getRememberMe()) ? 30 : 7;
        var cookie = CookieSupport.buildRefreshCookie(response.getRefreshToken(), ttlDays);
        response.setRefreshToken(null);
        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                .body(ApiResponse.success(response));
    }

    // TODO F02: POST /api/v1/auth/refresh
    @PostMapping("/refresh")
    public ResponseEntity<ApiResponse<AuthDtos.RefreshResponse>> refresh(
            @Valid @RequestBody AuthDtos.RefreshRequest request) {
        return ResponseEntity.ok(ApiResponse.success(accountService.refresh(request)));
    }

    // TODO F02: POST /api/v1/auth/logout
    @PostMapping("/logout")
    public ResponseEntity<ApiResponse<Void>> logout(
            @Valid @RequestBody AuthDtos.LogoutRequest request) {
        accountService.logout(request);
        return ResponseEntity.ok(ApiResponse.success(null));
    }

    // TODO F49: POST /api/v1/auth/oauth2/google (out of scope v1)
    @PostMapping("/oauth2/google")
    public ResponseEntity<ApiResponse<AuthDtos.LoginResponse>> googleLogin(
            @Valid @RequestBody AuthDtos.OAuth2LoginRequest request) {
        throw new UnsupportedOperationException("TODO F49 - out of scope v1");
    }
}