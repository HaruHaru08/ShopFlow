package com.shopflow.security.jwt;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

import java.security.interfaces.RSAPrivateKey;
import java.security.interfaces.RSAPublicKey;

/**
 * JWT configuration properties.
 * Keys loaded from environment variables (PEM format).
 */
@Component
@ConfigurationProperties(prefix = "jwt")
@Data
public class JwtProperties {

    private RSAPrivateKey privateKey;
    private RSAPublicKey publicKey;
    private long accessTokenTtlMinutes = 15;
    private long refreshTokenTtlDays = 7;
    private String issuer = "shopflow";
    private String audience = "shopflow-api";
}