package com.shopflow.security.jwt;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jws;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import com.shopflow.security.user.UserPrincipal;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.stereotype.Component;

import java.security.KeyFactory;
import java.security.interfaces.RSAPrivateKey;
import java.security.interfaces.RSAPublicKey;
import java.security.spec.PKCS8EncodedKeySpec;
import java.security.spec.X509EncodedKeySpec;
import java.time.Instant;
import java.util.Base64;
import java.util.Date;
import java.util.List;
import java.util.stream.Collectors;

/**
 * JWT token provider for RS256 signed tokens.
 * Access token: 15 minutes
 * Refresh token: 7 days (stored in DB with rotation)
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class JwtTokenProvider {

    private final JwtProperties properties;

    private RSAPrivateKey signKey;
    private RSAPublicKey verifyKey;

    @PostConstruct
    public void init() {
        this.signKey = parsePrivateKey(properties.getPrivateKey());
        this.verifyKey = parsePublicKey(properties.getPublicKey());
    }

    private static RSAPrivateKey parsePrivateKey(String key) {
        try {
            String base64 = key
                    .replace("-----BEGIN PRIVATE KEY-----", "")
                    .replace("-----END PRIVATE KEY-----", "")
                    .replace("-----BEGIN RSA PRIVATE KEY-----", "")
                    .replace("-----END RSA PRIVATE KEY-----", "")
                    .replaceAll("\\s", "");
            byte[] der = Base64.getDecoder().decode(base64);
            return (RSAPrivateKey) KeyFactory.getInstance("RSA")
                    .generatePrivate(new PKCS8EncodedKeySpec(der));
        } catch (Exception e) {
            throw new IllegalStateException("Không đọc được JWT_PRIVATE_KEY (PEM PKCS#8 hoặc raw base64)", e);
        }
    }

    private static RSAPublicKey parsePublicKey(String key) {
        try {
            String base64 = key
                    .replace("-----BEGIN PUBLIC KEY-----", "")
                    .replace("-----END PUBLIC KEY-----", "")
                    .replaceAll("\\s", "");
            byte[] der = Base64.getDecoder().decode(base64);
            return (RSAPublicKey) KeyFactory.getInstance("RSA")
                    .generatePublic(new X509EncodedKeySpec(der));
        } catch (Exception e) {
            throw new IllegalStateException("Không đọc được JWT_PUBLIC_KEY (PEM X.509 hoặc raw base64)", e);
        }
    }

    /**
     * Generate access token for authenticated user.
     */
    public String generateAccessToken(Authentication authentication) {
        Instant now = Instant.now();
        Instant expiry = now.plusSeconds(properties.getAccessTokenTtlMinutes() * 60);

        String authorities = authentication.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .collect(Collectors.joining(","));

        return Jwts.builder()
                .subject(authentication.getName()) // user ID as string
                .claim("auth", authorities)
                .claim("type", "access")
                .issuer(properties.getIssuer())
                .audience().add(properties.getAudience()).and()
                .issuedAt(Date.from(now))
                .expiration(Date.from(expiry))
                .signWith(signKey, io.jsonwebtoken.SignatureAlgorithm.RS256)
                .compact();
    }

    /**
     * Validate token and return claims.
     */
    public Jws<Claims> validateToken(String token) {
        return Jwts.parser()
                .verifyWith(verifyKey)
                .requireIssuer(properties.getIssuer())
                .requireAudience(properties.getAudience())
                .build()
                .parseSignedClaims(token);
    }

    /**
     * Extract authentication from valid access token.
     */
    public Authentication getAuthentication(String token) {
        Jws<Claims> jws = validateToken(token);
        Claims claims = jws.getPayload();

        String userId = claims.getSubject();
        String authorities = claims.get("auth", String.class);

        List<GrantedAuthority> grantedAuthorities = authorities != null
                ? List.of(authorities.split(",")).stream()
                        .map(SimpleGrantedAuthority::new)
                        .collect(Collectors.toList())
                : List.of();

        // Create principal with user ID
        UserPrincipal principal = new UserPrincipal(Long.parseLong(userId));

        return new UsernamePasswordAuthenticationToken(principal, token, grantedAuthorities);
    }

    /**
     * Extract user ID from token without full validation (for logging).
     */
    public Long getUserIdFromToken(String token) {
        try {
            Claims claims = Jwts.parser()
                    .verifyWith(verifyKey)
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();
            return Long.parseLong(claims.getSubject());
        } catch (Exception e) {
            return null;
        }
    }

    /**
     * Check if token is expired.
     */
    public boolean isTokenExpired(String token) {
        try {
            Jws<Claims> jws = validateToken(token);
            return jws.getPayload().getExpiration().before(new Date());
        } catch (JwtException e) {
            return true;
        }
    }

    /**
     * Get remaining TTL in seconds.
     */
    public long getRemainingTtlSeconds(String token) {
        try {
            Jws<Claims> jws = validateToken(token);
            long expiry = jws.getPayload().getExpiration().getTime();
            return Math.max(0, (expiry - System.currentTimeMillis()) / 1000);
        } catch (Exception e) {
            return 0;
        }
    }
}
