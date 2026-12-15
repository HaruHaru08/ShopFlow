package com.shopflow.audit;

import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.EnableAspectJAutoProxy;

/**
 * Audit module configuration (F46).
 * The AuditAspect itself lives in AuditAspect.java (one public class per file).
 *
 * TODO F46: persist audit entries via AuditLogRepository once implemented.
 */
@Configuration
@EnableAspectJAutoProxy
public class AuditConfig {
}
