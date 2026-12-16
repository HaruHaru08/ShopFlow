package com.shopflow.system;

import com.shopflow.account.entity.Role;
import com.shopflow.account.entity.User;
import com.shopflow.account.repository.RoleRepository;
import com.shopflow.account.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.Set;

/**
 * Seed tài khoản ADMIN đầu tiên (F03) — CHỈ khi:
 * - biến môi trường SEED_ADMIN_EMAIL và SEED_ADMIN_PASSWORD đều được set
 * - chưa có user ADMIN nào trong database
 * Mật khẩu KHÔNG BAO GIỜ hardcode; chạy lại là vô hại (idempotent).
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class AdminSeeder implements ApplicationRunner {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${SEED_ADMIN_EMAIL:}")
    private String seedAdminEmail;

    @Value("${SEED_ADMIN_PASSWORD:}")
    private String seedAdminPassword;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        runForTest(seedAdminEmail, seedAdminPassword);
    }

    /** Điểm vào dùng chung cho runner và test. */
    @Transactional
    public void runForTest(String email, String password) {
        if (email == null || email.isBlank() || password == null || password.isBlank()) {
            log.info("AdminSeeder: bỏ qua (thiếu SEED_ADMIN_EMAIL/SEED_ADMIN_PASSWORD)");
            return;
        }
        if (userRepository.existsByRoles_Code("ADMIN")) {
            log.info("AdminSeeder: bỏ qua (đã có ADMIN)");
            return;
        }
        if (password.length() < 8) {
            throw new IllegalStateException("SEED_ADMIN_PASSWORD quá yếu: tối thiểu 8 ký tự");
        }
        Role admin = roleRepository.findByCode("ADMIN")
                .orElseThrow(() -> new IllegalStateException("Thiếu role ADMIN trong database"));
        User adminUser = User.builder()
                .email(email.trim().toLowerCase())
                .passwordHash(passwordEncoder.encode(password))
                .fullName("Quản trị viên")
                .roles(Set.of(admin))
                .build();
        userRepository.save(adminUser);
        log.info("AdminSeeder: đã tạo ADMIN đầu tiên từ biến môi trường");
    }
}
