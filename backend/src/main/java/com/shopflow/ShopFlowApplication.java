package com.shopflow;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.annotation.EnableScheduling;

/**
 * ShopFlow - Multi-vendor E-commerce Marketplace Backend
 *
 * Modules:
 * - account: F01, F02, F21, F48, F55
 * - shop: F05, F06, F07, F08, F51, F52
 * - catalog: F09, F10, F11, F12, F17, F18, F19, F20
 * - inventory: F13, F14, F15, F16
 * - cart: F22
 * - order: F23, F24, F25, F26, F27, F28, F29, F30, F31, F32, F33, F36, F38
 * - promotion: F34, F35, F37, F58, F59
 * - commission: F38, F39, F40, F41, F42, F43, F60
 * - admin: F44, F45, F46, F47
 * - review: F53, F54, F55
 * - chat: F56, F57
 * - notification: F50 (out of scope v1)
 * - system: F65
 */
@SpringBootApplication
@EnableJpaAuditing(auditorAwareRef = "auditorAware")
@EnableAsync
@EnableScheduling
public class ShopFlowApplication {

    public static void main(String[] args) {
        SpringApplication.run(ShopFlowApplication.class, args);
    }
}