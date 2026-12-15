package com.shopflow.shop.dto;

import jakarta.validation.constraints.*;
import lombok.*;

import java.math.BigDecimal;
import java.util.List;

public class ShopDtos {

    // TODO F05: Register shop request
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RegisterRequest {
        @NotBlank @Size(max = 255)
        private String name;

        @NotBlank @Size(max = 255) @Pattern(regexp = "^[a-z0-9-]+$")
        private String slug;

        @Size(max = 5000)
        private String description;

        private String logoUrl;

        private String bannerUrl;

        @Size(max = 20)
        private String phone;

        @Email @Size(max = 255)
        private String email;
    }

    // TODO F05: Register response
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RegisterResponse {
        private Long shopId;
        private String name;
        private String slug;
        private String status;
        private String message;
    }

    // TODO F07: Update shop profile
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UpdateRequest {
        @Size(max = 255)
        private String name;

        @Size(max = 5000)
        private String description;

        private String logoUrl;

        private String bannerUrl;

        @Size(max = 20)
        private String phone;

        @Email @Size(max = 255)
        private String email;

        private Boolean isVacation;

        private String vacationMessage;
    }

    // TODO F07: Shop profile response (seller view)
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SellerShopResponse {
        private Long id;
        private String name;
        private String slug;
        private String description;
        private String logoUrl;
        private String bannerUrl;
        private String phone;
        private String email;
        private String status;
        private String rejectionReason;
        private BigDecimal commissionRate;
        private Boolean isVacation;
        private String vacationMessage;
        private java.time.LocalDateTime createdAt;
        private java.time.LocalDateTime approvedAt;
    }

    // TODO F07: Public shop response (customer view)
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PublicShopResponse {
        private Long id;
        private String name;
        private String slug;
        private String description;
        private String logoUrl;
        private String bannerUrl;
        private BigDecimal ratingAvg;
        private Long reviewCount;
        private Long totalSold;
        private Boolean isVacation;
        private String vacationMessage;
    }

    // TODO F06: Document upload
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class DocumentUploadRequest {
        @NotBlank
        private String type; // ID_CARD, BUSINESS_LICENSE, BANK_ACCOUNT

        @NotBlank
        private String fileUrl;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class DocumentResponse {
        private Long id;
        private String type;
        private String fileUrl;
        private String status;
        private String rejectionReason;
        private java.time.LocalDateTime createdAt;
        private java.time.LocalDateTime reviewedAt;
    }

    // TODO F06: Bank account
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class BankAccountRequest {
        @NotBlank @Size(max = 100)
        private String bankName;

        @NotBlank @Size(max = 50)
        private String accountNumber;

        @NotBlank @Size(max = 255)
        private String accountHolderName;

        @Size(max = 255)
        private String branch;

        private String qrCodeUrl;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class BankAccountResponse {
        private Long id;
        private String bankName;
        private String accountNumber;
        private String accountHolderName;
        private String branch;
        private String qrCodeUrl;
        private Boolean verified;
        private java.time.LocalDateTime verifiedAt;
    }

    // TODO F08: Admin shop list item
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AdminShopListItem {
        private Long id;
        private String name;
        private String slug;
        private String ownerEmail;
        private String ownerPhone;
        private String status;
        private BigDecimal commissionRate;
        private java.time.LocalDateTime createdAt;
        private java.time.LocalDateTime approvedAt;
    }

    // TODO F08: Admin approve/reject
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AdminReviewRequest {
        @NotBlank
        private String action; // APPROVE, REJECT

        private String rejectionReason;
    }
}