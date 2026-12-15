package com.shopflow.account.service;

import com.shopflow.account.entity.RefreshToken;
import com.shopflow.account.entity.User;
import com.shopflow.account.repository.RefreshTokenRepository;
import com.shopflow.common.exception.BusinessException;
import com.shopflow.common.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.HexFormat;

/**
 * Refresh token (F02): token ngẫu nhiên 256-bit, DB lưu SHA-256 hash.
 * Rotation: mỗi lần refresh thu hồi token cũ, cấp token mới (liên kết replaced_by_token_hash).
 * Reuse-detection: dùng lại token đã thu hồi là dấu hiệu đánh cắp -> revoke toàn bộ chuỗi của user.
 */
@Service
@RequiredArgsConstructor
public class RefreshTokenService {

    private final RefreshTokenRepository refreshTokenRepository;
    private final PlatformTransactionManager transactionManager;

    private static final SecureRandom RANDOM = new SecureRandom();

    public record Rotated(User user, String rawNew) {
    }

    /** Cấp token mới cho user (đăng nhập / rotation) — trả raw token, DB chỉ lưu hash. */
    @Transactional
    public String issue(User user, boolean rememberMe) {
        byte[] bytes = new byte[32];
        RANDOM.nextBytes(bytes);
        String raw = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        refreshTokenRepository.save(RefreshToken.builder()
                .user(user)
                .tokenHash(sha256Hex(raw))
                .expiresAt(LocalDateTime.now().plusDays(rememberMe ? 30 : 7))
                .build());
        return raw;
    }

    /**
     * Rotation: token hợp lệ -> thu hồi + cấp đôi mới.
     * Token sai / hết hạn / đã thu hồi -> revoke toàn chuỗi (nếu tìm ra user) rồi 401.
     */
    @Transactional
    public Rotated rotate(String rawToken) {
        RefreshToken current = refreshTokenRepository
                .findByTokenHash(sha256Hex(rawToken))
                .orElseThrow(() -> new BusinessException(ErrorCode.INVALID_CREDENTIALS,
                        "Phiên đăng nhập không hợp lệ, vui lòng đăng nhập lại"));

        boolean expired = current.getExpiresAt().isBefore(LocalDateTime.now());
        boolean reused = current.getRevokedAt() != null;
        if (expired || reused) {
            // Token cũ bị dùng lại sau rotation hoặc đã hết hạn: thu hồi mọi token còn sống của user.
            // Phải commit trong transaction RIÊNG (REQUIRES_NEW): exception bên dưới sẽ rollback
            // transaction chính của rotate(), không được kéo theo việc revoke chuỗi.
            TransactionTemplate requiresNew = new TransactionTemplate(transactionManager);
            requiresNew.setPropagationBehavior(TransactionTemplate.PROPAGATION_REQUIRES_NEW);
            Long userId = current.getUser().getId();
            requiresNew.executeWithoutResult(status ->
                    refreshTokenRepository.revokeAllActiveByUserId(userId));
            throw new BusinessException(ErrorCode.INVALID_CREDENTIALS,
                    "Phiên đăng nhập không hợp lệ, vui lòng đăng nhập lại");
        }

        String rawNew = issue(current.getUser(), false);
        current.setRevokedAt(LocalDateTime.now());
        current.setReplacedByTokenHash(sha256Hex(rawNew));
        refreshTokenRepository.save(current);
        return new Rotated(current.getUser(), rawNew);
    }

    /** Thu hồi 1 token (logout). Token lạ/đã thu hồi: bỏ qua — logout luôn thành công. */
    @Transactional
    public void revoke(String rawToken) {
        refreshTokenRepository.findByTokenHash(sha256Hex(rawToken))
                .filter(rt -> rt.getRevokedAt() == null)
                .ifPresent(rt -> {
                    rt.setRevokedAt(LocalDateTime.now());
                    refreshTokenRepository.save(rt);
                });
    }

    /** Reuse-detection: revoke mọi token chưa thu hồi của user — cả chuỗi chết sạch. */
    @Transactional(propagation = Propagation.REQUIRED)
    public void revokeChain(User user) {
        refreshTokenRepository.revokeAllActiveByUserId(user.getId());
    }

    public static String sha256Hex(String input) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(digest.digest(input.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("Thiếu thuật toán SHA-256", e);
        }
    }
}
