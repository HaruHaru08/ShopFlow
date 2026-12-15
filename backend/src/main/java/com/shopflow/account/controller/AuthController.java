package com.shopflow.account.controller;

import com.shopflow.account.dto.AuthDtos;
import com.shopflow.account.service.AccountService;
import com.shopflow.common.annotation.CurrentUser;
import com.shopflow.common.dto.ApiResponse;
import com.shopflow.common.exception.BusinessException;
import com.shopflow.common.exception.ErrorCode;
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

    // F02: POST /api/v1/auth/refresh — đọc refresh token từ httpOnly cookie, cấp đôi mới + cookie mới
    @PostMapping("/refresh")
    public ResponseEntity<ApiResponse<AuthDtos.RefreshResponse>> refresh(
            @CookieValue(name = CookieSupport.REFRESH_COOKIE, required = false) String refreshToken) {
        if (refreshToken == null || refreshToken.isBlank()) {
            throw new BusinessException(ErrorCode.INVALID_CREDENTIALS,
                    "Phiên đăng nhập không hợp lệ, vui lòng đăng nhập lại");
        }
        AccountService.RefreshResult result = accountService.refresh(refreshToken);
        var cookie = CookieSupport.buildRefreshCookie(result.rawNew(), 7);
        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                .body(ApiResponse.success(result.response()));
    }

    // F02: POST /api/v1/auth/logout — thu hồi refresh token + xóa cookie (Max-Age=0)
    @PostMapping("/logout")
    public ResponseEntity<ApiResponse<Void>> logout(
            @CookieValue(name = CookieSupport.REFRESH_COOKIE, required = false) String refreshToken) {
        if (refreshToken != null && !refreshToken.isBlank()) {
            accountService.logout(refreshToken);
        }
        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, CookieSupport.clearRefreshCookie().toString())
                .body(ApiResponse.success(null));
    }

    // F49: POST /api/v1/auth/oauth2/google — ID token từ Google Identity Services, cookie như login
    @PostMapping("/oauth2/google")
    public ResponseEntity<ApiResponse<AuthDtos.LoginResponse>> googleLogin(
            @Valid @RequestBody AuthDtos.OAuth2LoginRequest request) {
        AuthDtos.LoginResponse response = accountService.googleLogin(request.getProvider(), request.getIdToken());
        var cookie = CookieSupport.buildRefreshCookie(response.getRefreshToken(), 7);
        response.setRefreshToken(null);
        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                .body(ApiResponse.success(response));
    }
}