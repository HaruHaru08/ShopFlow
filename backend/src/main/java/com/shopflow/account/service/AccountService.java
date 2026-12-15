package com.shopflow.account.service;

import com.shopflow.account.dto.AuthDtos;
import com.shopflow.account.dto.AddressDtos;
import com.shopflow.account.dto.ProfileDtos;
import com.shopflow.account.entity.RefreshToken;
import com.shopflow.account.entity.Role;
import com.shopflow.account.entity.User;
import com.shopflow.account.entity.UserAddress;
import com.shopflow.account.repository.RefreshTokenRepository;
import com.shopflow.account.repository.RoleRepository;
import com.shopflow.account.repository.UserRepository;
import com.shopflow.account.repository.UserAddressRepository;
import com.shopflow.common.exception.BusinessException;
import com.shopflow.common.exception.ErrorCode;
import com.shopflow.security.jwt.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.HexFormat;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class AccountService {

    private final UserRepository userRepository;
    private final UserAddressRepository addressRepository;
    private final RoleRepository roleRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;

    private static final SecureRandom RANDOM = new SecureRandom();

    // F01: Đăng ký — tạo user CUSTOMER, KHÔNG tự đăng nhập (frontend đưa về /login?registered=1)
    @Transactional
    public AuthDtos.RegisterResponse register(AuthDtos.RegisterRequest request) {
        String email = request.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmail(email)) {
            throw new BusinessException(ErrorCode.EMAIL_OR_PHONE_ALREADY_REGISTERED,
                    "Email đã được sử dụng");
        }
        String phone = request.getPhone() != null ? request.getPhone().trim() : null;
        if (phone != null && !phone.isEmpty() && userRepository.existsByPhone(phone)) {
            throw new BusinessException(ErrorCode.EMAIL_OR_PHONE_ALREADY_REGISTERED,
                    "Số điện thoại đã được sử dụng");
        }

        Role customer = roleRepository.findByCode("CUSTOMER")
                .orElseThrow(() -> new IllegalStateException("Thiếu role CUSTOMER trong database"));

        User user = User.builder()
                .email(email)
                .phone(phone)
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .fullName(request.getFullName().trim())
                .roles(Set.of(customer))
                .build();
        user = userRepository.save(user);

        // Gửi email xác thực (F50 notification - out of scope v1)
        return AuthDtos.RegisterResponse.builder()
                .userId(user.getId())
                .email(user.getEmail())
                .message("Đăng ký thành công. Vui lòng đăng nhập.")
                .build();
    }

    // F02: Đăng nhập email hoặc SĐT — access token + refresh token (raw trả về cho controller set cookie)
    @Transactional
    public AuthDtos.LoginResponse login(AuthDtos.LoginRequest request) {
        String identifier = request.getEmail().trim();
        boolean isEmail = identifier.contains("@");
        User user = (isEmail
                ? userRepository.findByEmail(identifier.toLowerCase())
                : userRepository.findByPhone(identifier))
                .orElseThrow(() -> new BusinessException(ErrorCode.INVALID_CREDENTIALS,
                        "Email/SĐT hoặc mật khẩu không đúng"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new BusinessException(ErrorCode.INVALID_CREDENTIALS,
                    "Email/SĐT hoặc mật khẩu không đúng");
        }
        if (user.getStatus() == com.shopflow.account.entity.UserStatus.BANNED) {
            throw new BusinessException(ErrorCode.ACCOUNT_LOCKED, "Tài khoản đã bị khóa");
        }

        user.setLastLoginAt(LocalDateTime.now());
        userRepository.save(user);

        UsernamePasswordAuthenticationToken auth =
                new UsernamePasswordAuthenticationToken(user, null, user.getAuthorities());
        String accessToken = tokenProvider.generateAccessToken(auth);
        long expiresIn = tokenProvider.getRemainingTtlSeconds(accessToken);

        String rawRefresh = issueRefreshToken(user, Boolean.TRUE.equals(request.getRememberMe()));

        return AuthDtos.LoginResponse.builder()
                .accessToken(accessToken)
                .refreshToken(rawRefresh) // controller đọc để set cookie, không trả trong body
                .expiresIn(expiresIn)
                .user(toUserInfo(user))
                .build();
    }

    private static AuthDtos.UserInfo toUserInfo(User user) {
        return AuthDtos.UserInfo.builder()
                .id(user.getId())
                .email(user.getEmail())
                .phone(user.getPhone())
                .fullName(user.getFullName())
                .avatarUrl(user.getAvatarUrl())
                .roles(user.getRoles().stream().map(Role::getCode).toList())
                .build();
    }

    private String issueRefreshToken(User user, boolean rememberMe) {
        long ttlDays = rememberMe ? 30 : 7;
        byte[] bytes = new byte[32];
        RANDOM.nextBytes(bytes);
        String raw = java.util.Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);

        RefreshToken entity = RefreshToken.builder()
                .user(user)
                .tokenHash(sha256Hex(raw))
                .expiresAt(LocalDateTime.now().plusDays(ttlDays))
                .build();
        refreshTokenRepository.save(entity);
        return raw;
    }

    static String sha256Hex(String input) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(digest.digest(input.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("Thiếu thuật toán SHA-256", e);
        }
    }

    // TODO F02: Refresh access token using refresh token
    @Transactional
    public AuthDtos.RefreshResponse refresh(AuthDtos.RefreshRequest request) {
        // Validate refresh token (check hash, expiry, not revoked)
        // Rotate: revoke old, issue new pair
        throw new BusinessException(ErrorCode.NOT_IMPLEMENTED, "TODO F02");
    }

    // TODO F02: Logout - revoke refresh token
    @Transactional
    public void logout(AuthDtos.LogoutRequest request) {
        // Find and revoke refresh token
        throw new BusinessException(ErrorCode.NOT_IMPLEMENTED, "TODO F02");
    }

    // TODO F48: Get current user profile
    @Transactional(readOnly = true)
    public ProfileDtos.ProfileResponse getProfile(Long userId) {
        // Fetch user with roles
        throw new BusinessException(ErrorCode.NOT_IMPLEMENTED, "TODO F48");
    }

    // TODO F48: Update profile
    @Transactional
    public ProfileDtos.ProfileResponse updateProfile(Long userId, ProfileDtos.UpdateProfileRequest request) {
        // Update allowed fields
        // If phone changed, set phone_verified = false, send OTP
        throw new BusinessException(ErrorCode.NOT_IMPLEMENTED, "TODO F48");
    }

    // TODO F48: Change password
    @Transactional
    public void changePassword(Long userId, AuthDtos.ChangePasswordRequest request) {
        // Verify current password
        // Hash and save new password
        // Revoke all refresh tokens (force re-login)
        throw new BusinessException(ErrorCode.NOT_IMPLEMENTED, "TODO F48");
    }

    // TODO F21: List addresses
    @Transactional(readOnly = true)
    public List<AddressDtos.AddressResponse> listAddresses(Long userId) {
        throw new BusinessException(ErrorCode.NOT_IMPLEMENTED, "TODO F21");
    }

    // TODO F21: Add address
    @Transactional
    public AddressDtos.AddressResponse addAddress(Long userId, AddressDtos.AddressRequest request) {
        // If isDefault=true, unset other defaults
        // Save address
        throw new BusinessException(ErrorCode.NOT_IMPLEMENTED, "TODO F21");
    }

    // TODO F21: Update address
    @Transactional
    public AddressDtos.AddressResponse updateAddress(Long userId, Long addressId, AddressDtos.AddressRequest request) {
        throw new BusinessException(ErrorCode.NOT_IMPLEMENTED, "TODO F21");
    }

    // TODO F21: Delete address
    @Transactional
    public void deleteAddress(Long userId, Long addressId) {
        throw new BusinessException(ErrorCode.NOT_IMPLEMENTED, "TODO F21");
    }

    // TODO F21: Set default address
    @Transactional
    public void setDefaultAddress(Long userId, Long addressId) {
        throw new BusinessException(ErrorCode.NOT_IMPLEMENTED, "TODO F21");
    }
}