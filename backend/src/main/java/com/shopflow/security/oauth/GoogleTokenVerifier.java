package com.shopflow.security.oauth;

import com.shopflow.common.exception.BusinessException;
import com.shopflow.common.exception.ErrorCode;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Jwk;
import io.jsonwebtoken.security.Jwks;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.security.KeyFactory;
import java.security.interfaces.RSAPublicKey;
import java.security.spec.X509EncodedKeySpec;
import java.util.Base64;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Xác minh Google ID token (F49):
 * - JWKS từ https://www.googleapis.com/oauth2/v3/certs, chọn key theo kid, cache trong bộ nhớ
 * - kid lạ -> fetch lại đúng 1 lần (Google rotate keys)
 * - bắt buộc issuer https://accounts.google.com và audience = client-id của ta
 * - thiếu GOOGLE_OAUTH_CLIENT_ID -> 400 (nút Google đã bị ẩn ở frontend, gọi tay là lỗi cấu hình)
 */
@Component
@Slf4j
public class GoogleTokenVerifier {

    private static final String GOOGLE_ISSUER = "https://accounts.google.com";
    private static final String JWKS_URL = "https://www.googleapis.com/oauth2/v3/certs";

    @FunctionalInterface
    public interface Fetcher {
        String fetchJwks(String kid);
    }

    private final String clientId;
    private final Fetcher fetcher;
    private final Map<String, RSAPublicKey> keyCache = new ConcurrentHashMap<>();

    @org.springframework.beans.factory.annotation.Autowired
    public GoogleTokenVerifier(
            @Value("${app.oauth.google.client-id:}") String clientId,
            RestClient.Builder restClientBuilder) {
        this.clientId = clientId == null ? "" : clientId.trim();
        this.fetcher = kid -> restClientBuilder.build()
                .get()
                .uri(JWKS_URL)
                .retrieve()
                .body(String.class);
    }

    /** Dùng trong test: fetcher thay thế không gọi mạng. */
    public GoogleTokenVerifier(String clientId, Fetcher fetcher) {
        this.clientId = clientId == null ? "" : clientId.trim();
        this.fetcher = fetcher;
    }

    public GooglePayload verify(String idToken) {
        if (clientId.isEmpty()) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST,
                    "Google OAuth chưa được cấu hình trên máy chủ");
        }
        // kid từ header (chưa verify) để chọn key
        String kid = extractKid(idToken);
        if (kid == null) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST, "Token Google thiếu kid");
        }

        Claims claims = parseToken(idToken, keyCache.get(kid));
        if (claims == null) {
            loadKey(kid); // fetch lần đầu, hoặc cache stale (Google xoay key giữ nguyên kid) -> cập nhật
            claims = parseToken(idToken, keyCache.get(kid));
            if (claims == null) {
                loadKey(kid); // kid lạ sau Google rotation: fetch lại đúng 1 lần
                claims = parseToken(idToken, keyCache.get(kid));
            }
        }
        if (claims == null) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST, "Token Google không hợp lệ hoặc đã hết hạn");
        }

        Boolean emailVerified = claims.get("email_verified", Boolean.class);
        return new GooglePayload(
                claims.getSubject(),
                claims.get("email", String.class),
                Boolean.TRUE.equals(emailVerified));
    }

    /** Parse + verify; trả null khi key null hoặc token sai chữ ký / iss / aud / hết hạn. */
    private Claims parseToken(String idToken, RSAPublicKey key) {
        if (key == null) {
            return null;
        }
        try {
            return Jwts.parser()
                    .verifyWith(key)
                    .requireIssuer(GOOGLE_ISSUER)
                    .requireAudience(clientId)
                    .build()
                    .parseSignedClaims(idToken)
                    .getPayload();
        } catch (Exception e) {
            return null;
        }
    }

    private void loadKey(String kid) {
        String jwksJson = fetcher.fetchJwks(kid);
        if (jwksJson == null) {
            return;
        }
        try {
            // Dựng RSAPublicKey từ (n, e) — dùng Jackson có sẵn trong classpath
            com.fasterxml.jackson.databind.JsonNode keys = new com.fasterxml.jackson.databind.ObjectMapper()
                    .readTree(jwksJson).get("keys");
            if (keys == null) {
                return;
            }
            for (com.fasterxml.jackson.databind.JsonNode k : keys) {
                if (!"RSA".equals(k.path("kty").asText())) {
                    continue;
                }
                String parsedKid = k.path("kid").asText(null);
                if (parsedKid == null) {
                    continue;
                }
                java.math.BigInteger n = new java.math.BigInteger(1,
                        Base64.getUrlDecoder().decode(k.path("n").asText()));
                java.math.BigInteger e = new java.math.BigInteger(1,
                        Base64.getUrlDecoder().decode(k.path("e").asText()));
                RSAPublicKey rsa = (RSAPublicKey) KeyFactory.getInstance("RSA")
                        .generatePublic(new java.security.spec.RSAPublicKeySpec(n, e));
                keyCache.put(parsedKid, rsa);
            }
        } catch (Exception e) {
            log.warn("Không đọc được JWKS của Google: {}", e.getMessage());
        }
    }

    private static String extractKid(String token) {
        try {
            String[] parts = token.split("\\.");
            byte[] header = Base64.getUrlDecoder().decode(parts[0]);
            String json = new String(header, java.nio.charset.StandardCharsets.UTF_8);
            // "kid":"..." — đủ cho header JWT đơn giản của Google
            java.util.regex.Matcher m = java.util.regex.Pattern
                    .compile("\"kid\"\\s*:\\s*\"([^\"]+)\"").matcher(json);
            return m.find() ? m.group(1) : null;
        } catch (Exception e) {
            return null;
        }
    }
}
