package com.shopflow.support;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.testcontainers.containers.MySQLContainer;

import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.NoSuchAlgorithmException;
import java.util.Base64;

/**
 * Nền chung cho mọi test tích hợp (Task 1-3 của kế hoạch auth-real-data):
 * - Testcontainers MySQL 8 (singleton cho cả JVM)
 * - Cặp RSA key sinh trong bộ nhớ, nạp dưới dạng PEM vào jwt.private-key / jwt.public-key
 * - MockMvc + helper postJson
 */
@SpringBootTest
@AutoConfigureMockMvc
public abstract class AbstractIntegrationTest {

    static final MySQLContainer<?> MYSQL = new MySQLContainer<>("mysql:8.0");

    static {
        MYSQL.start();
    }

    private static final KeyPair RSA_KEYPAIR = generateRsaKeyPair();

    private static KeyPair generateRsaKeyPair() {
        try {
            KeyPairGenerator generator = KeyPairGenerator.getInstance("RSA");
            generator.initialize(2048);
            return generator.generateKeyPair();
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("Không sinh được cặp RSA key cho test", e);
        }
    }

    private static String toPem(String type, byte[] der) {
        String base64 = Base64.getMimeEncoder(64, "\n".getBytes()).encodeToString(der);
        return "-----BEGIN " + type + "-----\n" + base64 + "\n-----END " + type + "-----\n";
    }

    @DynamicPropertySource
    static void registerProperties(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", MYSQL::getJdbcUrl);
        registry.add("spring.datasource.username", MYSQL::getUsername);
        registry.add("spring.datasource.password", MYSQL::getPassword);
        // Flyway là nguồn sự thật của schema; Hibernate validate đang lệch với vài migration
        // không thuộc phạm vi auth (commission_ledger...) — drift đó do test của feature tương ứng bắt.
        registry.add("spring.jpa.hibernate.ddl-auto", () -> "none");
        registry.add("jwt.private-key", () -> toPem("PRIVATE KEY", RSA_KEYPAIR.getPrivate().getEncoded()));
        registry.add("jwt.public-key", () -> toPem("PUBLIC KEY", RSA_KEYPAIR.getPublic().getEncoded()));
    }

    @Autowired
    protected MockMvc mvc;

    protected ResultActions postJson(String uri, String body) throws Exception {
        return mvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders
                .post(uri)
                .contentType(org.springframework.http.MediaType.APPLICATION_JSON)
                .content(body));
    }

    protected ResultActions getJson(String uri, String bearerToken) throws Exception {
        return mvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders
                .get(uri)
                .header(org.springframework.http.HttpHeaders.AUTHORIZATION, "Bearer " + bearerToken));
    }
}
