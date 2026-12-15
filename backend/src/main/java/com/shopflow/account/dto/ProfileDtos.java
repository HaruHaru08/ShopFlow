package com.shopflow.account.dto;

import jakarta.validation.constraints.*;
import lombok.*;

public class ProfileDtos {

    // TODO F48: Profile management
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ProfileResponse {
        private Long id;
        private String email;
        private String phone;
        private String fullName;
        private String avatarUrl;
        private Boolean emailVerified;
        private Boolean phoneVerified;
        private java.util.List<String> roles;
        private java.time.LocalDateTime createdAt;
        private java.time.LocalDateTime lastLoginAt;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UpdateProfileRequest {
        @Size(max = 255)
        private String fullName;

        @Size(max = 20)
        private String phone;

        private String avatarUrl;
    }

    // TODO F48: Change password handled in AuthDtos
}