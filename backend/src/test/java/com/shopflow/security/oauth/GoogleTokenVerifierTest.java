package com.shopflow.security.oauth;

import com.shopflow.common.exception.BusinessException;
import com.shopflow.support.AbstractIntegrationTest;
import io.jsonwebtoken.Jwts;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;

import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.interfaces.RSAPublicKey;
import java.time.Instant;
import java.util.Base64;
import java.util.Date;
import java.util.HexFormat;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Task 3 - Google ID token verifier, KHÔNG gọi mạng: JWKS dựng từ RSA key sinh trong test.
 * SecurityConfig chưa cấu hình GOOGLE_OAUTH_CLIENT_ID ở test -> client-id trống -> endpoint 400.
 * Unit verify() dùng verifier được new thủ công với client-id test.
 */
class GoogleTokenVerifierTest extends AbstractIntegrationTest {

    static final String CLIENT_ID = "test-client-id.apps.googleusercontent.com";
    static final String ISSUER = "https://accounts.google.com";
    static final String KID = "test-kid-1";

    static KeyPair googleKeyPair() {
        try {
            KeyPairGenerator g = KeyPairGenerator.getInstance("RSA");
            g.initialize(2048);
            return g.generateKeyPair();
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }

    /** JWKS JSON đúng format Google trả cho RSA key pair của test. */
    static String jwksJson(KeyPair pair) {
        RSAPublicKey pub = (RSAPublicKey) pair.getPublic();
        String n = Base64.getUrlEncoder().withoutPadding().encodeToString(pub.getModulus().toByteArray());
        String e = Base64.getUrlEncoder().withoutPadding().encodeToString(pub.getPublicExponent().toByteArray());
        return "{\"keys\":[{\"kty\":\"RSA\",\"alg\":\"RS256\",\"use\":\"sig\",\"kid\":\"" + KID + "\",\"n\":\"" + n + "\",\"e\":\"" + e + "\"}]}";
    }

    /** Verifier không gọi Google thật: mock RestClient trả JWKS của key pair test. */
    private GoogleTokenVerifier verifier(KeyPair pair, GoogleTokenVerifier.Fetcher fetcher) {
        return new GoogleTokenVerifier(CLIENT_ID, fetcher);
    }

    private String idToken(KeyPair pair, String iss, String aud, Instant exp, String kid) {
        return Jwts.builder()
                .header().keyId(kid).and()
                .subject("google-sub-123")
                .claim("email", "gg@example.com")
                .claim("email_verified", true)
                .issuer(iss)
                .audience().add(aud).and()
                .issuedAt(Date.from(Instant.now()))
                .expiration(Date.from(exp))
                .signWith(pair.getPrivate(), io.jsonwebtoken.SignatureAlgorithm.RS256)
                .compact();
    }

    private static GoogleTokenVerifier.Fetcher staticFetcher(KeyPair pair) {
        return kid -> jwksJson(pair);
    }

    @Test
    void verify_ok_returns_payload() {
        KeyPair pair = googleKeyPair();
        GoogleTokenVerifier verifier = verifier(pair, staticFetcher(pair));
        String token = idToken(pair, ISSUER, CLIENT_ID, Instant.now().plusSeconds(600), KID);
        GooglePayload payload = verifier.verify(token);
        assertThat(payload.sub()).isEqualTo("google-sub-123");
        assertThat(payload.email()).isEqualTo("gg@example.com");
        assertThat(payload.emailVerified()).isTrue();
    }

    @Test
    void wrong_aud_400() {
        KeyPair pair = googleKeyPair();
        GoogleTokenVerifier verifier = verifier(pair, staticFetcher(pair));
        String token = idToken(pair, ISSUER, "other-client.apps.googleusercontent.com", Instant.now().plusSeconds(600), KID);
        assertThatThrownBy(() -> verifier.verify(token)).isInstanceOf(BusinessException.class);
    }

    @Test
    void wrong_iss_400() {
        KeyPair pair = googleKeyPair();
        GoogleTokenVerifier verifier = verifier(pair, staticFetcher(pair));
        String token = idToken(pair, "https://evil.example.com", CLIENT_ID, Instant.now().plusSeconds(600), KID);
        assertThatThrownBy(() -> verifier.verify(token)).isInstanceOf(BusinessException.class);
    }

    @Test
    void expired_400() {
        KeyPair pair = googleKeyPair();
        GoogleTokenVerifier verifier = verifier(pair, staticFetcher(pair));
        String token = idToken(pair, ISSUER, CLIENT_ID, Instant.now().minusSeconds(10), KID);
        assertThatThrownBy(() -> verifier.verify(token)).isInstanceOf(BusinessException.class);
    }

    @Test
    void same_kid_key_rotation_replaces_cached_key() {
        KeyPair oldPair = googleKeyPair();
        KeyPair newPair = googleKeyPair();
        java.util.concurrent.atomic.AtomicReference<KeyPair> current = new java.util.concurrent.atomic.AtomicReference<>(oldPair);
        GoogleTokenVerifier verifier = verifier(oldPair, kid -> jwksJson(current.get()));

        // Lần đầu: JWKS trả key cũ -> cache chứa key cũ, verify OK
        String oldToken = idToken(oldPair, ISSUER, CLIENT_ID, Instant.now().plusSeconds(600), KID);
        verifier.verify(oldToken);

        // Google xoay key nhưng GIỮ nguyên kid (JWKS spec cho phép)
        current.set(newPair);
        String newToken = idToken(newPair, ISSUER, CLIENT_ID, Instant.now().plusSeconds(600), KID);

        // Key trong cache phải được cập nhật theo JWKS -> token mới xác minh OK
        assertThat(verifier.verify(newToken).email()).isEqualTo("gg@example.com");
    }

    @Test
    void unknown_kid_refetches_once_then_400() {
        KeyPair pair = googleKeyPair();
        int[] fetchCount = {0};
        GoogleTokenVerifier.Fetcher fetcher = kid -> {
            fetchCount[0]++;
            return jwksJson(pair); // JWKS không chứa kid lạ
        };
        GoogleTokenVerifier verifier = verifier(pair, fetcher);
        String token = idToken(pair, ISSUER, CLIENT_ID, Instant.now().plusSeconds(600), "unknown-kid");
        assertThatThrownBy(() -> verifier.verify(token)).isInstanceOf(BusinessException.class);
        // cache miss (fetch 1) + refetch sau rotation (fetch 2) — rồi từ chối, KHÔNG loop
        assertThat(fetchCount[0]).as("kid lạ: fetch đúng 2 lần (cache miss + refetch) rồi từ chối").isEqualTo(2);
    }

    @Test
    void missing_client_id_400() {
        GoogleTokenVerifier verifier = new GoogleTokenVerifier("", staticFetcher(googleKeyPair()));
        assertThatThrownBy(() -> verifier.verify("any-token")).isInstanceOf(BusinessException.class);
    }

    @Test
    void endpoint_400_without_client_id_configured() throws Exception {
        // Test context chưa cấu hình GOOGLE_OAUTH_CLIENT_ID -> verifier trống -> 400
        mvc.perform(MockMvcRequestBuilders.post("/api/v1/auth/oauth2/google")
                        .contentType("application/json")
                        .content("{\"provider\":\"GOOGLE\",\"idToken\":\"x\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_REQUEST"));
    }
}
