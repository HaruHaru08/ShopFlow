package com.shopflow.security.jwt;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

/**
 * JWT configuration properties.
 * Keys are PEM strings from environment variables (Spring Boot không bind được
 * PEM trực tiếp sang RSAPrivateKey/RSAPublicKey) — JwtTokenProvider parse trong init().
 */
@Component
@ConfigurationProperties(prefix = "jwt")
@Data
public class JwtProperties {

    private String privateKey;
    private String publicKey;
    private long accessTokenTtlMinutes = 15;
    private long refreshTokenTtlDays = 7;
    private String issuer = "shopflow";
    private String audience = "shopflow-api";
}
