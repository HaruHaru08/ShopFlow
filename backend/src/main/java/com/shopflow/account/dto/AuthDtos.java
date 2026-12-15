package com.shopflow.account.dto;

import jakarta.validation.constraints.*;
import lombok.*;

public class AuthDtos {

    // TODO F01: Register request/response
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RegisterRequest {
        @NotBlank @Email @Size(max = 255)
        private String email;

        @Size(max = 20)
        private String phone;

        @NotBlank @Size(min = 8, max = 100)
        private String password;

        @NotBlank @Size(max = 255)
        private String fullName;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RegisterResponse {
        private Long userId;
        private String email;
        private String message;
    }

    // TODO F02: Login request/response
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LoginRequest {
        @NotBlank
        private String email; // or phone

        @NotBlank
        private String password;

        private Boolean rememberMe;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LoginResponse {
        private String accessToken;
        private String refreshToken;
        private Long expiresIn; // seconds
        private UserInfo user;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UserInfo {
        private Long id;
        private String email;
        private String phone;
        private String fullName;
        private String avatarUrl;
        private java.util.List<String> roles;
    }

    // TODO F02: Refresh token request/response
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RefreshRequest {
        @NotBlank
        private String refreshToken;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RefreshResponse {
        private String accessToken;
        private String refreshToken;
        private Long expiresIn;
    }

    // TODO F02: Logout request
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LogoutRequest {
        @NotBlank
        private String refreshToken;
    }

    // TODO F48: Change password
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ChangePasswordRequest {
        @NotBlank
        private String currentPassword;

        @NotBlank @Size(min = 8, max = 100)
        private String newPassword;
    }

    // TODO F49: OAuth2 (out of scope v1)
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OAuth2LoginRequest {
        @NotBlank
        private String provider; // GOOGLE

        @NotBlank
        private String idToken;
    }
}