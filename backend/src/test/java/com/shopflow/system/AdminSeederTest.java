package com.shopflow.system;

import com.shopflow.account.repository.UserRepository;
import com.shopflow.support.AbstractIntegrationTest;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/**
 * Task 3 - Seed tài khoản ADMIN đầu tiên từ biến môi trường (không hardcode mật khẩu).
 * Điểm seed là TOÀN CỤC (chưa có ADMIN nào trong DB) nên 3 test dùng chung một email
 * để thứ tự chạy JUnit không ảnh hưởng kết quả.
 */
class AdminSeederTest extends AbstractIntegrationTest {

    private static final String EMAIL = "seed-admin@test.vn";
    private static final String PASSWORD = "SeedAdmin@2026";

    @Autowired
    UserRepository userRepository;
    @Autowired
    PasswordEncoder passwordEncoder;
    @Autowired
    AdminSeeder adminSeeder;

    @Test
    void seeds_admin_when_env_set_and_no_admin_exists() {
        adminSeeder.runForTest(EMAIL, PASSWORD);

        var admin = userRepository.findByEmail(EMAIL).orElseThrow();
        assertThat(admin.getRoles()).anySatisfy(r -> assertThat(r.getCode()).isEqualTo("ADMIN"));
        assertThat(passwordEncoder.matches(PASSWORD, admin.getPasswordHash())).isTrue();
        assertThat(admin.getPasswordHash()).doesNotContain(PASSWORD); // BCrypt, không plaintext
    }

    @Test
    void idempotent_second_run_does_not_duplicate() {
        adminSeeder.runForTest(EMAIL, PASSWORD);
        adminSeeder.runForTest(EMAIL, PASSWORD);
        assertThat(userRepository.findAll()
                .stream().filter(u -> EMAIL.equals(u.getEmail())).count())
                .isEqualTo(1);
    }

    @Test
    void skips_when_env_missing() {
        long before = userRepository.count();
        adminSeeder.runForTest(null, null);
        adminSeeder.runForTest("only-email@test.vn", null);
        adminSeeder.runForTest(null, "only-password");
        assertThat(userRepository.count()).isEqualTo(before);
    }

    @Test
    void rejects_weak_password_fail_fast() {
        long before = userRepository.count();
        assertThatThrownBy(() -> adminSeeder.runForTest("weak-pass@test.vn", "abc"))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("tối thiểu 8 ký tự");
        assertThat(userRepository.count()).isEqualTo(before);
    }
}
