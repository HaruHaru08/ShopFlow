package com.shopflow.account.dto;

import jakarta.validation.constraints.*;
import lombok.*;

public class AddressDtos {

    // TODO F21: Address CRUD
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AddressRequest {
        @NotBlank @Size(max = 255)
        private String recipientName;

        @NotBlank @Size(max = 20)
        private String phone;

        @NotBlank @Size(max = 100)
        private String province;

        @NotBlank @Size(max = 100)
        private String district;

        @NotBlank @Size(max = 100)
        private String ward;

        @NotBlank @Size(max = 500)
        private String streetAddress;

        private Boolean isDefault;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AddressResponse {
        private Long id;
        private String recipientName;
        private String phone;
        private String province;
        private String district;
        private String ward;
        private String streetAddress;
        private Boolean isDefault;
        private String fullAddress; // computed
    }
}