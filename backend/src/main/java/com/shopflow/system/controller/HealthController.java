package com.shopflow.system.controller;

import java.time.Instant;
import java.util.Map;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1")
public class HealthController {

    // Health check rieng cua ung dung (ngoai /actuator/health da permitAll trong SecurityConfig)
    @GetMapping("/health")
    public Map<String, Object> health() {
        return Map.of("status", "UP", "timestamp", Instant.now().toString());
    }

    // TODO F65: thong tin phien ban phuc vu ban demo (Docker Compose)
    // TODO F47: rate limit ap dung cho cac API cong khai (xem module ratelimit)
    // TODO F46: audit log ghi nhan thao tac quan trong (xem module audit)
    // TODO F30: job nen tu huy don qua han (xem module scheduler)
}
